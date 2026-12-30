"use client";

import { AttachmentDrop, AttachmentRow, ColorField, Section, SelectField, TextField } from "@/components/artist/FichaFields";
import { DatePicker } from "@/components/artist/DatePicker";
import { PhoneField } from "@/components/artist/PhoneField";
import { SpecialtyFields } from "@/components/artist/SpecialtyFields";
import { CustomFieldInput } from "@/components/artist/CustomFieldInputs";
import {
  asCustomAnswers,
  fieldHelp,
  fieldLabel,
  fieldsInSection,
  isFieldVisible,
  sectionMeta,
  type ArtistFormConfig,
  type CustomFieldValue,
  type FormFieldConfig,
  type FormSectionId,
} from "@/lib/artist-form-config";
import { fileLabel } from "@/lib/artist-ficha";
import {
  ARTIST_CATEGORIES,
  DOCUMENT_TYPE_OPTIONS,
  ETHNICITY_OPTIONS,
  EYE_COLORS,
  GENDER_OPTIONS,
  HAIR_COLORS,
  LANGUAGE_LEVELS,
  OTHER_DOCUMENT_TYPES,
  SHIRT_SIZES,
  statusLabel,
  type ArtistDocument,
  type ArtistProfile,
  type LanguageLevel,
} from "@/lib/types";
import type { GroupType } from "@/lib/groups";

type PhotoItem = {
  path: string;
  preview: string;
  name: string;
  size: number | null;
  progress: number | null;
};

const GRID_SECTIONS = new Set<FormSectionId>(["datos_basicos", "medidas", "redes"]);

export function ArtistFichaForm({
  profile,
  config,
  documents,
  photoItems,
  cvMeta,
  fieldClass,
  tr,
  uploading,
  otherType,
  otherName,
  groupKind,
  groupEmails,
  groupName,
  onUpdate,
  onLanguage,
  onCustom,
  onCustomFile,
  onPhotoFiles,
  onMainPhoto,
  onDeletePhoto,
  onDocumentFiles,
  onOpenDocument,
  onDeleteDocument,
  onDeleteCv,
  onOtherType,
  onOtherName,
  onGroupKind,
  onGroupEmails,
  onGroupName,
}: {
  profile: ArtistProfile;
  config: ArtistFormConfig;
  documents: ArtistDocument[];
  photoItems: PhotoItem[];
  cvMeta: { name: string; size: number | null; progress: number | null } | null;
  fieldClass: string;
  tr: (es: string, en: string) => string;
  uploading: boolean;
  otherType: string;
  otherName: string;
  groupKind: "no" | GroupType;
  groupEmails: string;
  groupName: string;
  onUpdate: <K extends keyof ArtistProfile>(field: K, value: ArtistProfile[K]) => void;
  onLanguage: (index: number, value: LanguageLevel) => void;
  onCustom: (id: string, value: CustomFieldValue) => void;
  onCustomFile: (field: FormFieldConfig, file: File) => void;
  onPhotoFiles: (files: File[]) => void;
  onMainPhoto: (index: number) => void;
  onDeletePhoto: (index: number) => void;
  onDocumentFiles: (files: File[], type: string, description?: string, replace?: boolean) => void;
  onOpenDocument: (value: string | null) => void;
  onDeleteDocument: (doc: ArtistDocument) => void;
  onDeleteCv: () => void;
  onOtherType: (value: string) => void;
  onOtherName: (value: string) => void;
  onGroupKind: (value: "no" | GroupType) => void;
  onGroupEmails: (value: string) => void;
  onGroupName: (value: string) => void;
}) {
  const answers = asCustomAnswers(profile.custom_fields);

  function renderSection(section: FormSectionId) {
    const fields = fieldsInSection(config, section).filter((field) => field.id !== "email");
    if (fields.length === 0) return null;
    const meta = sectionMeta(section);
    const body = fields.map((field) => (
      <div
        key={field.id}
        className={
          field.kind === "custom" && (field.type === "texto_largo" || field.type === "lista_multiple" || field.type === "archivo")
            ? "md:col-span-2"
            : field.id === "availability_notes" || field.id === "bio" || field.id === "specialties" || field.id === "language_levels" || field.id === "videos" || field.id === "photos" || field.id === "documents" || field.id === "cv_url"
              ? "md:col-span-2"
              : undefined
        }
      >
        {field.kind === "custom" ? (
          <CustomFieldInput
            field={field}
            value={answers[field.id]}
            onChange={(value) => onCustom(field.id, value)}
            className={fieldClass}
            tr={tr}
            disabled={uploading}
            onFile={onCustomFile}
          />
        ) : (
          renderBuiltin(field)
        )}
      </div>
    ));
    return (
      <Section key={section} title={tr(meta.formTitleEs, meta.formTitleEn)}>
        {GRID_SECTIONS.has(section) ? <div className="grid gap-4 md:grid-cols-2">{body}</div> : <div className="space-y-5">{body}</div>}
        {section === "disponibilidad" ? (
          <p className="mt-4 text-sm text-muted-foreground">
            {tr("Estado", "Status")}: {statusLabel(profile.status)}
          </p>
        ) : null}
      </Section>
    );
  }

  function renderBuiltin(field: FormFieldConfig) {
    const label = fieldLabel(field, tr);
    const help = fieldHelp(field, tr);
    switch (field.id) {
      case "first_name":
        return <TextField label={label} value={profile.first_name || ""} onChange={(value) => onUpdate("first_name", value)} className={fieldClass} hint={help} />;
      case "last_name":
        return <TextField label={label} value={profile.last_name || ""} onChange={(value) => onUpdate("last_name", value)} className={fieldClass} hint={help} />;
      case "artistic_name":
        return <TextField label={label} value={profile.artistic_name || ""} onChange={(value) => onUpdate("artistic_name", value)} className={fieldClass} hint={help} />;
      case "nationality":
        return <TextField label={label} value={profile.nationality || ""} onChange={(value) => onUpdate("nationality", value)} className={fieldClass} hint={help} />;
      case "birth_date":
        return <DatePicker label={label} value={profile.birth_date?.slice(0, 10) || ""} onChange={(value) => onUpdate("birth_date", value)} className={fieldClass} hint={help || "dd/mm/aaaa"} />;
      case "gender":
        return (
          <SelectField
            label={label}
            value={profile.gender || ""}
            onChange={(value) => onUpdate("gender", value)}
            className={fieldClass}
            placeholder={tr("Selecciona...", "Select...")}
            options={GENDER_OPTIONS.map((item) => ({ value: item.value, label: tr(item.es, item.en) }))}
          />
        );
      case "document_type":
        return (
          <SelectField
            label={label}
            value={profile.document_type || ""}
            onChange={(value) => onUpdate("document_type", value)}
            className={fieldClass}
            placeholder={tr("Selecciona...", "Select...")}
            options={DOCUMENT_TYPE_OPTIONS.map((item) => ({ value: item.value, label: tr(item.es, item.en) }))}
          />
        );
      case "document_number":
        return <TextField label={label} value={profile.document_number || ""} onChange={(value) => onUpdate("document_number", value)} className={fieldClass} hint={help} />;
      case "phone":
        return <PhoneField label={label} value={profile.phone || ""} onChange={(value) => onUpdate("phone", value)} className={fieldClass} searchLabel={tr("Buscar país", "Search country")} />;
      case "whatsapp":
        return <PhoneField label={label} value={profile.whatsapp || ""} onChange={(value) => onUpdate("whatsapp", value)} className={fieldClass} searchLabel={tr("Buscar país", "Search country")} />;
      case "address_city":
        return <TextField label={label} value={profile.address_city || ""} onChange={(value) => onUpdate("address_city", value)} className={fieldClass} hint={help} />;
      case "address_country":
        return <TextField label={label} value={profile.address_country || ""} onChange={(value) => onUpdate("address_country", value)} className={fieldClass} hint={help} />;
      case "bio":
        return (
          <textarea
            value={profile.bio || ""}
            onChange={(event) => onUpdate("bio", event.target.value)}
            rows={5}
            className={fieldClass}
            aria-label={label}
          />
        );
      case "height_cm":
        return <TextField label={label} value={profile.height_cm?.toString() || ""} onChange={(value) => onUpdate("height_cm", value ? Number(value) : null)} className={fieldClass} type="number" hint={help} />;
      case "weight_kg":
        return <TextField label={label} value={profile.weight_kg?.toString() || ""} onChange={(value) => onUpdate("weight_kg", value ? Number(value) : null)} className={fieldClass} type="number" hint={help} />;
      case "shirt_size":
        return (
          <SelectField
            label={label}
            value={profile.shirt_size || ""}
            onChange={(value) => onUpdate("shirt_size", value)}
            className={fieldClass}
            placeholder={tr("Selecciona...", "Select...")}
            options={SHIRT_SIZES.map((size) => ({ value: size, label: size }))}
          />
        );
      case "pants_size":
        return <TextField label={label} value={profile.pants_size || ""} onChange={(value) => onUpdate("pants_size", value)} className={fieldClass} hint={help} />;
      case "shoe_size":
        return <TextField label={label} value={profile.shoe_size || ""} onChange={(value) => onUpdate("shoe_size", value)} className={fieldClass} hint={help} />;
      case "hair_color":
        return <ColorField label={label} value={profile.hair_color || ""} options={HAIR_COLORS} otherLabel={tr("Otro", "Other")} onChange={(value) => onUpdate("hair_color", value)} className={fieldClass} />;
      case "eye_color":
        return <ColorField label={label} value={profile.eye_color || ""} options={EYE_COLORS} otherLabel={tr("Otro", "Other")} onChange={(value) => onUpdate("eye_color", value)} className={fieldClass} />;
      case "ethnicity":
        return (
          <SelectField
            label={label}
            value={profile.ethnicity || ""}
            onChange={(value) => onUpdate("ethnicity", value)}
            className={fieldClass}
            placeholder={tr("Opcional", "Optional")}
            options={ETHNICITY_OPTIONS.map((item) => ({ value: item.value, label: tr(item.es, item.en) }))}
          />
        );
      case "main_category":
        return (
          <SelectField
            label={label}
            value={profile.main_category || ""}
            onChange={(value) => onUpdate("main_category", value)}
            className={fieldClass}
            placeholder={tr("Selecciona...", "Select...")}
            options={ARTIST_CATEGORIES.map((item) => ({ value: item.value, label: item.label }))}
          />
        );
      case "specialties":
        return isFieldVisible(config, "main_category") || profile.main_category ? (
          <SpecialtyFields profile={profile} onChange={onUpdate} className={fieldClass} tr={tr} />
        ) : (
          <SpecialtyFields profile={profile} onChange={onUpdate} className={fieldClass} tr={tr} />
        );
      case "language_levels":
        return (
          <div className="space-y-3">
            {(profile.language_levels ?? []).map((item, index) => (
              <div key={`lang-${index}`} className="grid gap-3 md:grid-cols-[1fr_1fr_auto]">
                <TextField label={tr("Idioma", "Language")} value={item.language} onChange={(value) => onLanguage(index, { ...item, language: value })} className={fieldClass} />
                <SelectField
                  label={tr("Nivel", "Level")}
                  value={item.level}
                  onChange={(value) => onLanguage(index, { ...item, level: value })}
                  className={fieldClass}
                  placeholder={tr("Selecciona...", "Select...")}
                  options={LANGUAGE_LEVELS.map((level) => ({ value: level.value, label: tr(level.es, level.en) }))}
                />
                <button type="button" className="self-end pb-2 text-sm text-destructive" onClick={() => onUpdate("language_levels", (profile.language_levels ?? []).filter((_, itemIndex) => itemIndex !== index))}>
                  {tr("Quitar", "Remove")}
                </button>
              </div>
            ))}
            <button type="button" className="border border-border px-3 py-2 text-xs uppercase tracking-[0.14em]" onClick={() => onUpdate("language_levels", [...(profile.language_levels ?? []), { language: "", level: "" }])}>
              {tr("Agregar idioma", "Add language")}
            </button>
          </div>
        );
      case "availability_date":
        return <DatePicker label={label} value={profile.availability_date?.slice(0, 10) || ""} onChange={(value) => onUpdate("availability_date", value)} className={fieldClass} hint={help || "dd/mm/aaaa"} />;
      case "availability_notes":
        return (
          <label className="block text-sm text-foreground/80">
            {label}
            <textarea
              value={profile.availability_notes || ""}
              onChange={(event) => onUpdate("availability_notes", event.target.value)}
              rows={3}
              placeholder={tr("Ej. solo contratos de 6 meses", "E.g. only 6-month contracts")}
              className={`${fieldClass} mt-1`}
            />
          </label>
        );
      case "years_experience":
        return <TextField label={label} value={profile.years_experience?.toString() || ""} onChange={(value) => onUpdate("years_experience", value ? Number(value) : null)} className={fieldClass} type="number" hint={help} />;
      case "cv_url":
        return (
          <DocumentSlot
            label={label}
            hint={help || tr("Sube tu hoja de vida en PDF con tus espectáculos, lugares, roles, estudios, capacitaciones, premios y reconocimientos.", "Upload your CV in PDF with your shows, places, roles, studies, training, awards and recognition.")}
            accept=".pdf,application/pdf"
            file={profile.cv_url ? { name: cvMeta?.name || fileLabel(profile.cv_url), size: cvMeta?.size ?? null, progress: cvMeta?.progress ?? null } : null}
            viewLabel={tr("Ver", "View")}
            removeLabel={tr("Quitar", "Remove")}
            disabled={uploading}
            onFiles={(files) => onDocumentFiles(files, "cv")}
            onView={() => onOpenDocument(profile.cv_url)}
            onRemove={onDeleteCv}
          />
        );
      case "instagram":
        return <TextField label={label} value={profile.instagram || ""} onChange={(value) => onUpdate("instagram", value)} className={fieldClass} hint={help} />;
      case "tiktok":
        return <TextField label={label} value={profile.tiktok || ""} onChange={(value) => onUpdate("tiktok", value)} className={fieldClass} hint={help} />;
      case "youtube":
        return <TextField label={label} value={profile.youtube || ""} onChange={(value) => onUpdate("youtube", value)} className={fieldClass} hint={help} />;
      case "facebook":
        return <TextField label={label} value={profile.facebook || ""} onChange={(value) => onUpdate("facebook", value)} className={fieldClass} hint={help} />;
      case "website":
        return <TextField label={label} value={profile.website || ""} onChange={(value) => onUpdate("website", value)} className={fieldClass} hint={help} />;
      case "videos":
        return (
          <div>
            <p className="mb-2 text-sm text-foreground/80">{label}</p>
            <div className="space-y-2">
              {(profile.videos && profile.videos.length > 0 ? profile.videos : [""]).map((url, index) => (
                <div key={`video-${index}`} className="flex gap-2">
                  <input
                    value={url}
                    onChange={(event) => {
                      const videos = [...(profile.videos && profile.videos.length > 0 ? profile.videos : [""])];
                      videos[index] = event.target.value;
                      onUpdate("videos", videos);
                    }}
                    placeholder="https://"
                    className={fieldClass}
                  />
                  <button
                    type="button"
                    aria-label={tr("Quitar video", "Remove video")}
                    className="border border-border px-3 text-destructive"
                    onClick={() => onUpdate("videos", (profile.videos ?? []).filter((_, itemIndex) => itemIndex !== index))}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
            {(profile.videos?.length ?? 0) < 10 ? (
              <button
                type="button"
                className="mt-3 border border-border px-3 py-2 text-xs uppercase tracking-[0.14em]"
                onClick={() => onUpdate("videos", [...(profile.videos ?? []), ""])}
              >
                {tr("+ Agregar video", "+ Add video")}
              </button>
            ) : null}
          </div>
        );
      case "photos":
        return (
          <div className="space-y-4">
            <AttachmentDrop
              label={label}
              hint={help || tr("Elige una o varias fotos, o arrástralas aquí. Máximo 10.", "Choose one or more photos, or drag them here. Maximum 10.")}
              accept="image/*"
              multiple
              disabled={uploading || photoItems.length >= 10}
              onFiles={onPhotoFiles}
            />
            <ul className="space-y-2">
              {photoItems.map((item, index) => (
                <li key={`${item.path}-${index}`} className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label={tr("Foto principal", "Main photo")}
                    className={`text-lg ${profile.main_photo === item.path || (!profile.main_photo && index === 0) ? "text-primary" : "text-muted-foreground"}`}
                    onClick={() => onMainPhoto(index)}
                  >
                    ★
                  </button>
                  <ul className="min-w-0 flex-1">
                    <AttachmentRow
                      name={item.name}
                      size={item.size}
                      progress={item.progress}
                      preview={item.preview}
                      viewLabel={tr("Ver", "View")}
                      removeLabel={tr("Quitar foto", "Remove photo")}
                      onRemove={() => onDeletePhoto(index)}
                    />
                  </ul>
                </li>
              ))}
            </ul>
          </div>
        );
      case "documents":
        return (
          <div className="space-y-5">
            <p className="text-sm text-foreground/80">{tr("Cédula / Documento de identidad", "ID document")}</p>
            <DocumentSlot
              label={tr("Frente", "Front")}
              hint={tr("Haz clic o arrastra el frente del documento.", "Click or drag the front of the document.")}
              accept=".pdf,image/*"
              file={documentFile(documents, "cedula")}
              viewLabel={tr("Ver", "View")}
              removeLabel={tr("Quitar", "Remove")}
              disabled={uploading}
              onFiles={(files) => onDocumentFiles(files, "cedula")}
              onView={() => onOpenDocument(documents.find((item) => item.document_type === "cedula")?.file_url ?? null)}
              onRemove={() => {
                const doc = documents.find((item) => item.document_type === "cedula");
                if (doc) onDeleteDocument(doc);
              }}
            />
            <DocumentSlot
              label={tr("Reverso", "Back")}
              hint={tr("Haz clic o arrastra el reverso del documento.", "Click or drag the back of the document.")}
              accept=".pdf,image/*"
              file={documentFile(documents, "cedula_reverso")}
              viewLabel={tr("Ver", "View")}
              removeLabel={tr("Quitar", "Remove")}
              disabled={uploading}
              onFiles={(files) => onDocumentFiles(files, "cedula_reverso")}
              onView={() => onOpenDocument(documents.find((item) => item.document_type === "cedula_reverso")?.file_url ?? null)}
              onRemove={() => {
                const doc = documents.find((item) => item.document_type === "cedula_reverso");
                if (doc) onDeleteDocument(doc);
              }}
            />
            <DocumentSlot
              label={tr("Pasaporte", "Passport")}
              hint={tr("Haz clic o arrastra el pasaporte.", "Click or drag the passport here.")}
              accept=".pdf,image/*"
              file={documentFile(documents, "pasaporte")}
              viewLabel={tr("Ver", "View")}
              removeLabel={tr("Quitar", "Remove")}
              disabled={uploading}
              onFiles={(files) => onDocumentFiles(files, "pasaporte")}
              onView={() => onOpenDocument(documents.find((item) => item.document_type === "pasaporte")?.file_url ?? null)}
              onRemove={() => {
                const doc = documents.find((item) => item.document_type === "pasaporte");
                if (doc) onDeleteDocument(doc);
              }}
            />
            <div className="space-y-3 border-t border-border pt-4">
              <p className="text-sm text-foreground/80">{tr("Otros documentos", "Other documents")}</p>
              <div className="grid gap-3 md:grid-cols-2">
                <SelectField
                  label={tr("Tipo", "Type")}
                  value={otherType}
                  onChange={onOtherType}
                  className={fieldClass}
                  placeholder={tr("Selecciona...", "Select...")}
                  options={OTHER_DOCUMENT_TYPES.map((item) => ({ value: item.value, label: tr(item.es, item.en) }))}
                />
                <TextField label={tr("Nombre o descripción", "Name or description")} value={otherName} onChange={onOtherName} className={fieldClass} />
              </div>
              <AttachmentDrop
                label={tr("Agregar otro documento", "Add another document")}
                hint={tr("PDF o imagen.", "PDF or image.")}
                accept=".pdf,image/*"
                disabled={uploading}
                onFiles={(files) => {
                  onDocumentFiles(files, otherType || "otro", otherName, false);
                  onOtherName("");
                }}
              />
              <ul className="space-y-2">
                {documents.filter((doc) => !["cedula", "cedula_reverso", "pasaporte"].includes(doc.document_type)).map((doc) => (
                  <AttachmentRow
                    key={doc.id}
                    name={`${doc.description || doc.file_name || doc.document_type}`}
                    size={doc.file_size}
                    viewLabel={tr("Ver", "View")}
                    removeLabel={tr("Quitar", "Remove")}
                    onView={() => onOpenDocument(doc.file_url)}
                    onRemove={() => onDeleteDocument(doc)}
                  />
                ))}
              </ul>
            </div>
          </div>
        );
      default:
        return null;
    }
  }

  return (
    <div className="space-y-8">
      {renderSection("datos_basicos")}
      {renderSection("medidas")}
      {renderSection("especialidades")}
      {renderSection("sobre_mi")}
      {renderSection("idiomas")}
      {renderSection("disponibilidad")}
      {renderSection("trayectoria")}
      {renderSection("redes")}
      {renderSection("fotos_videos")}
      {renderSection("documentos")}

      <Section title={tr("¿Te postulas como pareja o grupo?", "Are you applying as a pair or a group?")}>
        <div className="grid gap-4 md:grid-cols-2">
          <SelectField
            label={tr("Tipo de postulación", "Application type")}
            value={groupKind}
            onChange={(value) => onGroupKind(value as "no" | GroupType)}
            className={fieldClass}
            placeholder={tr("Selecciona...", "Select...")}
            options={[
              { value: "no", label: tr("No", "No") },
              { value: "pareja", label: tr("Pareja", "Pair") },
              { value: "grupo", label: tr("Grupo", "Group") },
            ]}
          />
          {groupKind !== "no" ? (
            <TextField
              label={groupKind === "grupo" ? tr("Correos de los integrantes", "Member emails") : tr("Correo de la otra persona", "Partner email")}
              value={groupEmails}
              onChange={onGroupEmails}
              className={fieldClass}
            />
          ) : null}
          {groupKind === "grupo" ? (
            <TextField
              label={tr("Nombre del grupo (opcional)", "Group name (optional)")}
              value={groupName}
              onChange={onGroupName}
              className={fieldClass}
            />
          ) : null}
        </div>
        <p className="mt-3 text-sm text-muted-foreground">
          {tr("El vínculo es opcional y no bloquea el registro. La otra persona verá la invitación al entrar a su perfil.", "Linking is optional and does not block registration. The other person will see the invitation when they open their profile.")}
        </p>
      </Section>
    </div>
  );
}

function documentFile(documents: ArtistDocument[], type: string) {
  const doc = documents.find((item) => item.document_type === type);
  if (!doc) return null;
  return { name: doc.file_name || fileLabel(doc.file_url), size: doc.file_size ?? null, progress: null };
}

function DocumentSlot({
  label,
  hint,
  accept,
  file,
  viewLabel,
  removeLabel,
  disabled,
  onFiles,
  onView,
  onRemove,
}: {
  label: string;
  hint: string;
  accept: string;
  file: { name: string; size: number | null; progress: number | null } | null;
  viewLabel: string;
  removeLabel: string;
  disabled?: boolean;
  onFiles: (files: File[]) => void;
  onView: () => void;
  onRemove: () => void;
}) {
  return (
    <div className="space-y-2">
      <AttachmentDrop label={label} hint={hint} accept={accept} disabled={disabled} onFiles={onFiles} />
      {file ? (
        <ul>
          <AttachmentRow
            name={file.name}
            size={file.size}
            progress={file.progress}
            viewLabel={viewLabel}
            removeLabel={removeLabel}
            onView={onView}
            onRemove={onRemove}
          />
        </ul>
      ) : null}
    </div>
  );
}
