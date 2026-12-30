import { createClient } from "@supabase/supabase-js";
import { chromium } from "playwright";
import { readFileSync } from "node:fs";

const appOrigin = process.env.APP_ORIGIN || "http://localhost:3003";
const supabaseHost = "https://xkqpctkmobepnbtejekm.supabase.co";

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function captureOtp(flowType) {
  let captured = null;
  const client = createClient(supabaseHost, "test-anon-key", {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
      flowType,
    },
    global: {
      fetch: async (url, init) => {
        captured = { url: String(url), body: JSON.parse(String(init?.body || "{}")) };
        return new Response("{}", { status: 200, headers: { "Content-Type": "application/json" } });
      },
    },
  });
  await client.auth.signInWithOtp({
    email: "colega@example.com",
    options: { shouldCreateUser: true, emailRedirectTo: `${appOrigin}/equipo/crear-contrasena` },
  });
  return captured;
}

async function verifyOutgoingRequest() {
  const source = readFileSync(new URL("../src/lib/team-invite.ts", import.meta.url), "utf8");
  assert(!source.includes("code_challenge"), "team-invite.ts must not send a PKCE code_challenge");
  assert(source.includes("create_user: true"), "invite request must allow creating the invited user");
  assert(source.includes("/equipo/crear-contrasena"), "invite redirect must land on the set-password page");
  assert(source.includes("/api/admin/team/invite"), "the browser must send invitations through the server route");
  const route = readFileSync(new URL("../src/app/api/admin/team/invite/route.ts", import.meta.url), "utf8");
  assert(route.includes("is_superadmin"), "the invite route must verify the caller is a superadmin");
  assert(!route.includes("is_authorized_team_email"), "the invite route must not call is_authorized_team_email");

  const pkce = await captureOtp("pkce");
  const implicit = await captureOtp("implicit");
  assert(pkce?.body?.code_challenge, "PKCE client should send a code_challenge");
  assert(implicit?.body?.code_challenge == null, "implicit client should not send a usable code_challenge");
  console.log("outgoing invite request: no PKCE challenge");
}

function fakeJwt(email) {
  const encode = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");
  return `${encode({ alg: "none", typ: "JWT" })}.${encode({
    sub: email.startsWith("admin") ? "admin-user" : "invited-user",
    email,
    role: "authenticated",
    exp: Math.floor(Date.now() / 1000) + 3600,
  })}.sig`;
}

function fakeUser(email) {
  return {
    id: email.startsWith("admin") ? "admin-user" : "invited-user",
    email,
    aud: "authenticated",
    role: "authenticated",
    email_confirmed_at: "2026-12-29T00:00:00Z",
    app_metadata: { provider: "email" },
    user_metadata: {},
    created_at: "2026-12-29T00:00:00Z",
  };
}

async function mockSupabase(page, email) {
  await page.route(`${supabaseHost}/**`, async (route) => {
    const url = route.request().url();
    if (url.includes("/auth/v1/user")) {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(fakeUser(email)),
      });
      return;
    }
    if (url.includes("/auth/v1/logout")) {
      await route.fulfill({ status: 204, body: "" });
      return;
    }
    if (url.includes("/auth/v1/token")) {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          access_token: fakeJwt(email),
          refresh_token: "invited-refresh",
          expires_in: 3600,
          token_type: "bearer",
          user: fakeUser(email),
        }),
      });
      return;
    }
    if (url.includes("/rest/v1/rpc/")) {
      await route.fulfill({ status: 200, contentType: "application/json", body: "true" });
      return;
    }
    await route.fulfill({ status: 200, contentType: "application/json", body: "{}" });
  });
}

async function verifyFreshBrowserSession(browser) {
  const context = await browser.newContext();
  const page = await context.newPage();
  await mockSupabase(page, "colega@example.com");
  const hash = new URLSearchParams({
    access_token: fakeJwt("colega@example.com"),
    refresh_token: "invited-refresh",
    expires_in: "3600",
    token_type: "bearer",
    type: "magiclink",
  });
  await page.goto(`${appOrigin}/equipo/crear-contrasena#${hash.toString()}`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Guardar contraseña" }).waitFor({ timeout: 15000 });
  const stored = await page.evaluate(() => {
    const key = Object.keys(localStorage).find((item) => item.includes("auth-token"));
    return key ? localStorage.getItem(key) : null;
  });
  assert(stored && stored.includes("colega@example.com"), "fresh browser did not store the invited user's session");
  await context.close();
  console.log("fresh browser: invitation hash established the invited session");
}

async function verifyStaleAdminSessionRejected(browser) {
  const context = await browser.newContext();
  const page = await context.newPage();
  await mockSupabase(page, "admin@example.com");
  await page.goto(`${appOrigin}/equipo`, { waitUntil: "domcontentloaded" });
  const adminToken = fakeJwt("admin@example.com");
  await page.evaluate((accessToken) => {
    const session = {
      access_token: accessToken,
      refresh_token: "admin-refresh",
      expires_in: 3600,
      expires_at: Math.floor(Date.now() / 1000) + 3600,
      token_type: "bearer",
      user: { id: "admin-user", email: "admin@example.com" },
    };
    localStorage.setItem("sb-xkqpctkmobepnbtejekm-auth-token", JSON.stringify(session));
  }, adminToken);
  await page.goto(`${appOrigin}/equipo/crear-contrasena`, { waitUntil: "networkidle" });
  await page.getByText("El enlace no es válido o ya expiró").waitFor({ timeout: 15000 });
  const formVisible = await page.getByRole("button", { name: "Guardar contraseña" }).count();
  assert(formVisible === 0, "set-password form appeared without a valid invitation link");
  await context.close();
  console.log("missing invite link: existing admin session was not accepted");

  const invalid = await browser.newContext();
  const invalidPage = await invalid.newPage();
  await mockSupabase(invalidPage, "admin@example.com");
  await invalidPage.goto(`${appOrigin}/equipo`, { waitUntil: "domcontentloaded" });
  await invalidPage.evaluate((accessToken) => {
    localStorage.setItem("sb-xkqpctkmobepnbtejekm-auth-token", JSON.stringify({
      access_token: accessToken,
      refresh_token: "admin-refresh",
      expires_in: 3600,
      expires_at: Math.floor(Date.now() / 1000) + 3600,
      token_type: "bearer",
      user: { id: "admin-user", email: "admin@example.com" },
    }));
  }, fakeJwt("admin@example.com"));
  await invalidPage.goto(`${appOrigin}/equipo/crear-contrasena#error=access_denied&error_description=Email+link+is+invalid`, { waitUntil: "networkidle" });
  await invalidPage.getByText("Email link is invalid").waitFor({ timeout: 15000 });
  assert(await invalidPage.getByRole("button", { name: "Guardar contraseña" }).count() === 0, "invalid invitation link still showed the password form");
  await invalid.close();
  console.log("invalid invite link: existing admin session was not accepted");
}

async function verifyTeamRecovery(browser) {
  const context = await browser.newContext();
  const page = await context.newPage();
  let recoverUrl = "";
  await page.route(`${supabaseHost}/**`, async (route) => {
    const url = route.request().url();
    if (url.includes("/auth/v1/recover")) {
      recoverUrl = url;
      await route.fulfill({ status: 200, contentType: "application/json", body: "{}" });
      return;
    }
    await route.fulfill({ status: 200, contentType: "application/json", body: "{}" });
  });
  await page.goto(`${appOrigin}/equipo`, { waitUntil: "networkidle" });
  await page.getByRole("link", { name: "¿Olvidaste tu contraseña?" }).click();
  await page.waitForURL("**/recuperar-contrasena?next=/equipo");
  await page.locator("input[type=email]:visible").fill("director@example.com");
  await page.locator("button:visible", { hasText: "Enviar enlace" }).click();
  await page.getByText("Te enviamos un correo").waitFor({ timeout: 10000 });
  assert(recoverUrl.includes("redirect_to="), "recovery request did not include redirect_to");
  const redirectTo = decodeURIComponent(new URL(recoverUrl).searchParams.get("redirect_to") || "");
  assert(redirectTo === "http://localhost:3003/restablecer-contrasena?next=/equipo", `team recovery redirect was ${redirectTo}`);
  await page.locator("a:visible", { hasText: "Volver a iniciar sesión" }).click();
  await page.waitForURL("**/equipo");
  await context.close();

  const resetContext = await browser.newContext();
  const resetPage = await resetContext.newPage();
  await mockSupabase(resetPage, "director@example.com");
  await resetPage.route(`${supabaseHost}/auth/v1/user**`, async (route) => {
    if (route.request().method() === "PUT") {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(fakeUser("director@example.com")),
      });
      return;
    }
    await route.fallback();
  });
  const hash = new URLSearchParams({
    access_token: fakeJwt("director@example.com"),
    refresh_token: "recovery-refresh",
    expires_in: "3600",
    token_type: "bearer",
    type: "recovery",
  });
  await resetPage.goto(`${appOrigin}/restablecer-contrasena?next=/equipo#${hash.toString()}`, { waitUntil: "networkidle" });
  await resetPage.locator("input[type=password]:visible").nth(0).fill("nuevaClave1");
  await resetPage.locator("input[type=password]:visible").nth(1).fill("nuevaClave1");
  await resetPage.locator("button:visible", { hasText: "Guardar contraseña" }).click();
  await resetPage.waitForURL("**/equipo", { timeout: 15000 });
  await resetContext.close();
  console.log("team recovery: returns to the team entrance");
}

const browser = await chromium.launch({
  executablePath: "/usr/bin/google-chrome",
  args: ["--no-sandbox"],
});

try {
  await verifyOutgoingRequest();
  await verifyFreshBrowserSession(browser);
  await verifyStaleAdminSessionRejected(browser);
  await verifyTeamRecovery(browser);
  console.log("team invite checks passed");
} finally {
  await browser.close();
}
