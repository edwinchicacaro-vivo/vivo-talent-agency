import { escapeHtml } from "@/lib/escape-html";
import { categoryLabel, formatDateEs, type Offer } from "@/lib/types";

export function OfferDetails({
  offer,
  allCategoriesLabel = "Todas las categorías",
}: {
  offer: Offer;
  allCategoriesLabel?: string;
}) {
  const rows = [
    { label: "Categoría", value: offer.category_filter ? categoryLabel(offer.category_filter) : allCategoriesLabel },
    { label: "Nombre", value: offer.title },
    { label: "Lugar", value: offer.place },
    { label: "Fecha inicio contrato", value: formatDateEs(offer.contract_start_date) },
    { label: "Fecha final contrato", value: formatDateEs(offer.contract_end_date) },
    { label: "Fecha de la convocatoria", value: formatDateEs(offer.event_date) },
    { label: "Abierta hasta", value: formatDateEs(offer.deadline) },
    { label: "Salario", value: offer.salary },
  ].filter((row) => Boolean(row.value));

  return (
    <div>
      {offer.image_url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={offer.image_url} alt="" className="mb-4 h-40 w-full object-cover" />
      ) : null}
      <dl className="space-y-2 text-sm">
        {rows.map((row) => (
          <div key={row.label}>
            <dt className="text-[0.68rem] uppercase tracking-[0.16em] text-muted-foreground">{row.label}</dt>
            <dd className={row.label === "Nombre" ? "mt-1 font-display text-3xl" : "mt-1"}>{row.value}</dd>
          </div>
        ))}
      </dl>
      {offer.description ? <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{offer.description}</p> : null}
    </div>
  );
}

export function offerEmailHtml(offer: Offer) {
  const rows = [
    ["Categoría", offer.category_filter ? categoryLabel(offer.category_filter) : "Todas las categorías"],
    ["Nombre", offer.title],
    ["Lugar", offer.place],
    ["Fecha inicio contrato", formatDateEs(offer.contract_start_date)],
    ["Fecha final contrato", formatDateEs(offer.contract_end_date)],
    ["Fecha de la convocatoria", formatDateEs(offer.event_date)],
    ["Abierta hasta", formatDateEs(offer.deadline)],
    ["Salario", offer.salary],
  ].filter(([, value]) => Boolean(value));

  return `${rows.map(([label, value]) => `<p><strong>${escapeHtml(label)}:</strong> ${escapeHtml(value)}</p>`).join("")}${
    offer.description ? `<p>${escapeHtml(offer.description)}</p>` : ""
  }<p>Entra a tu perfil en Vivo Talent Agency para marcar si te interesa.</p>`;
}
