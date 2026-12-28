import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

function envConfigured() {
  return Boolean(process.env.RESEND_API_KEY && process.env.RESEND_FROM);
}

export async function GET() {
  return NextResponse.json({ configured: envConfigured() });
}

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

  const { data: isAdmin, error: adminError } = await supabase.rpc("is_admin");
  if (adminError || !isAdmin) {
    return NextResponse.json({ error: "Solo el equipo puede enviar ofertas." }, { status: 403 });
  }

  const body = (await request.json()) as { offerId?: string };
  if (!body.offerId) {
    return NextResponse.json({ error: "Falta el identificador de la oferta." }, { status: 400 });
  }

  if (!envConfigured()) {
    return NextResponse.json({ skipped: true, sent: 0 });
  }

  const { data: offer, error: offerError } = await supabase.from("offers").select("*").eq("id", body.offerId).single();
  if (offerError || !offer) {
    return NextResponse.json({ error: offerError?.message || "Oferta no encontrada." }, { status: 404 });
  }

  let query = supabase.from("artist_profiles").select("email, main_category, full_name, artistic_name");
  if (offer.category_filter) {
    query = query.eq("main_category", offer.category_filter);
  }
  const { data: artists, error: artistError } = await query;
  if (artistError) {
    return NextResponse.json({ error: artistError.message }, { status: 500 });
  }

  const recipients = (artists ?? []).map((artist) => artist.email).filter((email): email is string => Boolean(email));
  let sent = 0;
  for (const email of recipients) {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.RESEND_FROM,
        to: [email],
        subject: offer.title,
        html: `<p>${offer.description}</p>${offer.place ? `<p>Lugar: ${offer.place}</p>` : ""}${
          offer.event_date ? `<p>Fecha: ${offer.event_date}</p>` : ""
        }${offer.deadline ? `<p>Fecha límite: ${offer.deadline}</p>` : ""}<p>Entra a tu perfil en Vivo Talent Agency para marcar si te interesa.</p>`,
      }),
    });
    if (response.ok) sent += 1;
  }

  return NextResponse.json({ skipped: false, sent });
}
