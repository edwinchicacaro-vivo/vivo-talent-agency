import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { offerEmailHtml } from "@/components/offers/OfferDetails";
import type { Offer } from "@/lib/types";

const BATCH_SIZE = 100;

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

  const { data: canEdit, error: adminError } = await supabase.rpc("can_edit");
  if (adminError || !canEdit) {
    return NextResponse.json({ error: "Solo un editor o superadmin puede enviar ofertas." }, { status: 403 });
  }

  const body = (await request.json()) as { offerId?: string };
  if (!body.offerId) {
    return NextResponse.json({ error: "Falta el identificador de la oferta." }, { status: 400 });
  }

  if (!envConfigured()) {
    return NextResponse.json({ skipped: true, sent: 0, failed: 0, failures: [] });
  }

  const { data: offer, error: offerError } = await supabase.from("offers").select("*").eq("id", body.offerId).single();
  const typedOffer = offer as Offer;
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
  const html = offerEmailHtml(typedOffer);
  let sent = 0;
  const failures: { email: string; error: string }[] = [];

  for (let index = 0; index < recipients.length; index += BATCH_SIZE) {
    const chunk = recipients.slice(index, index + BATCH_SIZE);
    const response = await fetch("https://api.resend.com/emails/batch", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(
        chunk.map((email) => ({
          from: process.env.RESEND_FROM,
          to: [email],
          subject: typedOffer.title,
          html,
        })),
      ),
    });

    if (!response.ok) {
      let message = `Error ${response.status}`;
      try {
        const payload = (await response.json()) as { message?: string };
        message = payload.message || message;
      } catch {
        // Keep the status text when the body is not JSON.
      }
      for (const email of chunk) failures.push({ email, error: message });
      continue;
    }

    const payload = (await response.json()) as { data?: { id?: string }[] };
    const accepted = payload.data?.length ?? chunk.length;
    sent += accepted;
    if (accepted < chunk.length) {
      for (const email of chunk.slice(accepted)) {
        failures.push({ email, error: "Resend no confirmó el envío." });
      }
    }
  }

  return NextResponse.json({ skipped: false, sent, failed: failures.length, failures });
}
