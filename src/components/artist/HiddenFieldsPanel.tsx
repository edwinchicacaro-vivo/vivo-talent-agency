"use client";

import {
  builtinDisplayValue,
  fieldLabel,
  fieldsInSection,
  formatCustomValue,
  asCustomAnswers,
  FORM_SECTIONS,
  type ArtistFormConfig,
} from "@/lib/artist-form-config";
import type { ArtistProfile } from "@/lib/types";

export function HiddenFieldsPanel({
  profile,
  config,
}: {
  profile: ArtistProfile;
  config: ArtistFormConfig;
}) {
  const answers = asCustomAnswers(profile.custom_fields);
  const rows = FORM_SECTIONS.flatMap((section) =>
    fieldsInSection(config, section.id, { includeHidden: true, includeDeleted: true })
      .filter((field) => field.id !== "email")
      .filter((field) => !field.visible || field.deleted)
      .map((field) => {
        const value =
          field.kind === "custom"
            ? formatCustomValue(field, answers[field.id], (es) => es)
            : builtinDisplayValue(profile, field.id);
        return { field, value, section: section.es };
      })
      .filter((row) => row.value),
  );

  if (rows.length === 0) return null;

  return (
    <section className="border border-border bg-stage p-6">
      <h3 className="mb-2 font-display text-2xl">Campos ocultos</h3>
      <p className="mb-4 text-xs text-muted-foreground">
        Estos datos siguen guardados. El artista no los ve mientras el campo esté oculto o retirado.
      </p>
      <div className="space-y-3">
        {rows.map((row) => (
          <div key={row.field.id} className="grid gap-1 border-b border-border/70 pb-2 sm:grid-cols-[180px_minmax(0,1fr)] sm:gap-4">
            <p className="text-xs uppercase tracking-[0.14em] text-muted-foreground">
              {fieldLabel(row.field, (es) => es)}
              {row.field.deleted ? " · retirado" : ""}
            </p>
            <p className="text-sm">{row.value}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
