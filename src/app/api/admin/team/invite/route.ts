import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { isRateLimitError, teamInviteOtpBody, teamInviteRedirectTo } from "@/lib/team-invite";

export async function POST(request: Request) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !supabaseAnon) {
    return NextResponse.json({ error: "Faltan las variables de Supabase." }, { status: 500 });
  }

  const authHeader = request.headers.get("authorization") || "";
  const token = authHeader.replace(/^Bearer\s+/i, "");
  if (!token) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  const supabase = createClient(supabaseUrl, supabaseAnon, {
    global: { headers: { Authorization: `Bearer ${token}` } },
  });

  const { data: isSuperadmin, error: roleError } = await supabase.rpc("is_superadmin");
  if (roleError || !isSuperadmin) {
    return NextResponse.json({ error: "Solo un superadmin puede enviar invitaciones." }, { status: 403 });
  }

  const body = (await request.json()) as { email?: string; origin?: string };
  const email = body.email?.trim().toLowerCase() ?? "";
  if (!email) {
    return NextResponse.json({ error: "Falta el correo." }, { status: 400 });
  }

  const { data: member, error: memberError } = await supabase.from("admins").select("email").eq("email", email).maybeSingle();
  if (memberError) {
    return NextResponse.json({ error: memberError.message }, { status: 500 });
  }
  if (!member) {
    const { data: members } = await supabase.from("admins").select("email");
    const authorized = (members ?? []).some((row) => row.email?.trim().toLowerCase() === email);
    if (!authorized) {
      return NextResponse.json({ error: "Este correo no está autorizado como equipo." }, { status: 400 });
    }
  }

  const origin = (body.origin || new URL(request.url).origin).replace(/\/$/, "");
  const redirectTo = teamInviteRedirectTo(origin);
  const response = await fetch(`${supabaseUrl}/auth/v1/otp?redirect_to=${encodeURIComponent(redirectTo)}`, {
    method: "POST",
    headers: {
      apikey: supabaseAnon,
      Authorization: `Bearer ${supabaseAnon}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(teamInviteOtpBody(email)),
  });

  if (!response.ok) {
    let message = "No se pudo enviar la invitación.";
    try {
      const payload = (await response.json()) as { msg?: string; error_description?: string; message?: string };
      message = payload.msg || payload.error_description || payload.message || message;
    } catch {
      // Keep the default message when the error body is not JSON.
    }
    if (isRateLimitError(message) || response.status === 429) {
      return NextResponse.json(
        { error: "Se alcanzó el límite de correos por hora. Intenta de nuevo en un rato." },
        { status: 429 },
      );
    }
    return NextResponse.json({ error: message }, { status: 400 });
  }

  return NextResponse.json({ ok: true });
}
