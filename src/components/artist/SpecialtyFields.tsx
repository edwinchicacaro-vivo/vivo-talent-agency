"use client";

import { ChipGroup, TagField } from "@/components/artist/FichaFields";
import {
  CIRCUS_SKILLS,
  DANCE_STYLES,
  MUSIC_GENRES,
  MUSICIAN_INSTRUMENTS,
  SINGER_TYPES,
  SINGING_GENRES,
  TECHNICAL_AREAS,
  VOICE_TYPES,
  type ArtistProfile,
} from "@/lib/types";

export function SpecialtyFields({
  profile,
  onChange,
  className,
  tr,
}: {
  profile: ArtistProfile;
  onChange: <K extends keyof ArtistProfile>(field: K, value: ArtistProfile[K]) => void;
  className: string;
  tr: (es: string, en: string) => string;
}) {
  const category = profile.main_category;
  const singerTypes = profile.singer_types ?? [];

  function setSingerTypes(next: string[]) {
    onChange("singer_types", next);
    if (next.includes("teatro_musical")) onChange("also_dances", true);
    if (next.includes("con_instrumento")) onChange("plays_instrument", true);
  }

  if (category === "bailarines") {
    return <ChipGroup label={tr("Estilos de baile", "Dance styles")} options={DANCE_STYLES} value={profile.dance_styles ?? []} onChange={(value) => onChange("dance_styles", value)} allowCustom addLabel={tr("+ Agregar", "+ Add")} />;
  }
  if (category === "cantantes") {
    return (
      <div className="space-y-5">
        <ChipGroup
          label={tr("Tipo de cantante", "Singer type")}
          options={SINGER_TYPES.map((item) => ({ value: item.value, label: tr(item.es, item.en) }))}
          value={singerTypes}
          onChange={setSingerTypes}
        />
        <ChipGroup label={tr("Tipo de voz", "Voice type")} options={VOICE_TYPES} value={(profile.singing_styles ?? []).filter((item) => VOICE_TYPES.includes(item as typeof VOICE_TYPES[number]))} onChange={(voices) => {
          const genres = (profile.singing_styles ?? []).filter((item) => !VOICE_TYPES.includes(item as typeof VOICE_TYPES[number]));
          onChange("singing_styles", [...voices, ...genres]);
        }} />
        <ChipGroup label={tr("Géneros", "Genres")} options={SINGING_GENRES} allowCustom addLabel={tr("+ Agregar", "+ Add")} value={(profile.singing_styles ?? []).filter((item) => !VOICE_TYPES.includes(item as typeof VOICE_TYPES[number]))} onChange={(genres) => {
          const voices = (profile.singing_styles ?? []).filter((item) => VOICE_TYPES.includes(item as typeof VOICE_TYPES[number]));
          onChange("singing_styles", [...voices, ...genres]);
        }} />
        <Toggle label={tr("¿También tocas algún instrumento?", "Do you also play an instrument?")} checked={Boolean(profile.plays_instrument)} onChange={(value) => onChange("plays_instrument", value)} />
        {profile.plays_instrument ? (
          <ChipGroup label={tr("Instrumentos", "Instruments")} options={MUSICIAN_INSTRUMENTS} value={profile.instruments ?? []} onChange={(value) => onChange("instruments", value)} allowCustom addLabel={tr("+ Agregar", "+ Add")} />
        ) : null}
        <Toggle label={tr("¿También bailas?", "Do you also dance?")} checked={Boolean(profile.also_dances)} onChange={(value) => onChange("also_dances", value)} />
        {profile.also_dances ? (
          <ChipGroup label={tr("Estilos de baile", "Dance styles")} options={DANCE_STYLES} value={profile.dance_styles ?? []} onChange={(value) => onChange("dance_styles", value)} allowCustom addLabel={tr("+ Agregar", "+ Add")} />
        ) : null}
      </div>
    );
  }
  if (category === "musicos") {
    return (
      <div className="space-y-5">
        <ChipGroup label={tr("Instrumentos", "Instruments")} options={MUSICIAN_INSTRUMENTS} value={profile.instruments ?? []} onChange={(value) => onChange("instruments", value)} allowCustom addLabel={tr("+ Agregar", "+ Add")} />
        <ChipGroup label={tr("Géneros", "Genres")} options={MUSIC_GENRES} value={profile.music_genres ?? []} onChange={(value) => onChange("music_genres", value)} allowCustom addLabel={tr("+ Agregar", "+ Add")} />
      </div>
    );
  }
  if (category === "acrobatas") {
    return <ChipGroup label={tr("Disciplinas acrobáticas", "Acrobatic disciplines")} options={CIRCUS_SKILLS} value={profile.circus_skills ?? []} onChange={(value) => onChange("circus_skills", value)} allowCustom addLabel={tr("+ Agregar", "+ Add")} />;
  }
  if (category === "tecnicos") {
    return <ChipGroup label={tr("Áreas técnicas", "Technical areas")} options={TECHNICAL_AREAS} value={profile.technical_areas ?? []} onChange={(value) => onChange("technical_areas", value)} allowCustom addLabel={tr("+ Agregar", "+ Add")} />;
  }
  if (category === "otro") {
    return <TagField label={tr("Otras habilidades", "Other skills")} value={profile.other_skills ?? []} onChange={(value) => onChange("other_skills", value)} placeholder={tr("Ej. actuación", "E.g. acting")} addLabel={tr("Agregar", "Add")} className={className} />;
  }
  return <p className="text-sm text-muted-foreground">{tr("Elige una categoría principal para ver las especialidades.", "Choose a main category to see the specialties.")}</p>;
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (value: boolean) => void }) {
  return (
    <label className="flex items-center gap-3 text-sm">
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      {label}
    </label>
  );
}
