import { NextResponse } from "next/server";
import { createServiceClient, createUserClient } from "@/lib/supabase/admin";

function bearer(request: Request) {
  return (request.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
}

async function requireAdmin(request: Request) {
  const token = bearer(request);
  if (!token) return { error: NextResponse.json({ error: "No autorizado." }, { status: 401 }) };
  const userClient = createUserClient(token);
  if (!userClient) return { error: NextResponse.json({ error: "Faltan las variables de Supabase." }, { status: 500 }) };
  const { data: isAdmin, error } = await userClient.rpc("is_admin");
  if (error || !isAdmin) return { error: NextResponse.json({ error: "Solo el equipo puede gestionar colaboradores." }, { status: 403 }) };
  const { data: userData } = await userClient.auth.getUser();
  return { userClient, user: userData.user };
}

function rateLimitMessage(message: string) {
  const lower = message.toLowerCase();
  if (lower.includes("rate") || lower.includes("limit") || lower.includes("over_email")) {
    return "Supabase limitó el envío de correos (unos 2 por hora con el servicio por defecto). Espera un rato e inténtalo de nuevo, o configura SMTP propio.";
  }
  return message;
}

export async function GET(request: Request) {
  const auth = await requireAdmin(request);
  if ("error" in auth && auth.error) return auth.error;
  const { data, error } = await auth.userClient!.rpc("list_team_members");
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({
    members: data ?? [],
    serviceRoleConfigured: Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY),
  });
}

export async function POST(request: Request) {
  const auth = await requireAdmin(request);
  if ("error" in auth && auth.error) return auth.error;

  const body = (await request.json()) as { email?: string; name?: string; origin?: string };
  const email = body.email?.trim().toLowerCase() ?? "";
  const name = body.name?.trim() || null;
  if (!email || !email.includes("@")) {
    return NextResponse.json({ error: "Escribe un correo válido." }, { status: 400 });
  }

  const service = createServiceClient();
  if (!service) {
    return NextResponse.json({
      error: "Falta SUPABASE_SERVICE_ROLE_KEY en el servidor. Sin esa variable no se puede enviar la invitación.",
    }, { status: 500 });
  }

  const { data: existingAdmin } = await service.from("admins").select("id").ilike("email", email).maybeSingle();
  if (existingAdmin) {
    return NextResponse.json({ error: "Ese correo ya forma parte del equipo." }, { status: 409 });
  }

  const { data: authUsers, error: listError } = await service.auth.admin.listUsers({ page: 1, perPage: 200 });
  if (listError) return NextResponse.json({ error: listError.message }, { status: 500 });
  const existingUser = authUsers.users.find((user) => user.email?.toLowerCase() === email);

  const { error: insertError } = await service.from("admins").insert({
    email,
    name,
    user_id: existingUser?.id ?? null,
  });
  if (insertError) return NextResponse.json({ error: insertError.message }, { status: 500 });

  if (existingUser) {
    return NextResponse.json({
      invited: false,
      message: "Esa persona ya tiene cuenta. Se añadió al equipo y puede entrar o usar ¿Olvidaste tu contraseña?",
    });
  }

  const origin = body.origin && /^https?:\/\//.test(body.origin) ? body.origin.replace(/\/$/, "") : "";
  const redirectTo = `${origin || "https://vivo-talent-agency.vercel.app"}/restablecer-contrasena`;
  const { data: invited, error: inviteError } = await service.auth.admin.inviteUserByEmail(email, {
    redirectTo,
    data: name ? { full_name: name } : undefined,
  });
  if (inviteError) {
    return NextResponse.json({
      invited: false,
      message: `El correo se añadió al equipo, pero no se pudo enviar la invitación: ${rateLimitMessage(inviteError.message)}`,
    });
  }

  if (invited.user?.id) {
    await service.from("admins").update({ user_id: invited.user.id }).eq("email", email);
  }

  return NextResponse.json({
    invited: true,
    message: "Invitación enviada. La persona recibirá un correo para crear su contraseña y entrar al panel.",
  });
}

export async function DELETE(request: Request) {
  const auth = await requireAdmin(request);
  if ("error" in auth && auth.error) return auth.error;

  const body = (await request.json()) as { id?: string };
  if (!body.id) return NextResponse.json({ error: "Falta el colaborador." }, { status: 400 });

  const { data: members, error: listError } = await auth.userClient!.rpc("list_team_members");
  if (listError) return NextResponse.json({ error: listError.message }, { status: 500 });
  const rows = (members ?? []) as { id: string; email: string; user_id: string | null }[];
  if (rows.length <= 1) {
    return NextResponse.json({ error: "No puedes quitar al último miembro del equipo." }, { status: 400 });
  }
  const target = rows.find((row) => row.id === body.id);
  if (!target) return NextResponse.json({ error: "No se encontró ese colaborador." }, { status: 404 });
  const selfEmail = auth.user?.email?.toLowerCase();
  if (target.user_id === auth.user?.id || target.email.toLowerCase() === selfEmail) {
    return NextResponse.json({ error: "No puedes quitarte el acceso a ti mismo." }, { status: 400 });
  }

  const writer = createServiceClient();
  if (!writer) {
    return NextResponse.json({
      error: "Falta SUPABASE_SERVICE_ROLE_KEY en el servidor. Sin esa variable no se puede quitar el acceso.",
    }, { status: 500 });
  }
  const { error: deleteError } = await writer.from("admins").delete().eq("id", body.id);
  if (deleteError) return NextResponse.json({ error: deleteError.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
