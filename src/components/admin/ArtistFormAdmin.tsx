"use client";

import { useEffect, useMemo, useState } from "react";
import { ArtistFichaForm } from "@/components/artist/ArtistFichaForm";
import { UnsavedGuard } from "@/components/artist/UnsavedGuard";
import { Button } from "@/components/ui/button";
import { useAdminAccess } from "@/lib/admin-access";
import {
  CUSTOM_FIELD_TYPES,
  DEFAULT_FORM_CONFIG,
  FORM_SECTIONS,
  fieldLabel,
  fieldsInSection,
  mergeFormConfig,
  moveField,
  newCustomFieldId,
  nextOrder,
  type ArtistFormConfig,
  type CustomFieldType,
  type FormFieldConfig,
  type FormSectionId,
} from "@/lib/artist-form-config";
import { loadArtistFormConfig, saveArtistFormConfig } from "@/lib/artist-form-store";
import { DEMO_ARTIST_SESSION } from "@/lib/demo";
import { normalizeProfile } from "@/lib/artist-ficha";
import { CustomFieldInput } from "@/components/artist/CustomFieldInputs";

const fieldClass = "w-full border border-input bg-background px-3 py-2 text-sm text-foreground";

export function ArtistFormAdmin() {
  const { isSuperadmin } = useAdminAccess();
  const [saved, setSaved] = useState<ArtistFormConfig>(DEFAULT_FORM_CONFIG);
  const [config, setConfig] = useState<ArtistFormConfig>(DEFAULT_FORM_CONFIG);
  const [section, setSection] = useState<FormSectionId>("datos_basicos");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [previewProfile, setPreviewProfile] = useState(() => normalizeProfile(DEMO_ARTIST_SESSION));
  const dirty = JSON.stringify(config) !== JSON.stringify(saved);

  useEffect(() => {
    let cancelled = false;
    void loadArtistFormConfig().then((next) => {
      if (cancelled) return;
      setConfig(next);
      setSaved(next);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const sectionFields = useMemo(
    () => fieldsInSection(config, section, { includeHidden: true }),
    [config, section],
  );

  function updateField(id: string, patch: Partial<FormFieldConfig>) {
    setConfig((current) => ({
      ...current,
      fields: current.fields.map((field) => {
        if (field.id !== id) return field;
        if (field.locked) {
          return {
            ...field,
            label_es: patch.label_es ?? field.label_es,
            label_en: patch.label_en ?? field.label_en,
            help_es: patch.help_es ?? field.help_es,
            help_en: patch.help_en ?? field.help_en,
          };
        }
        return { ...field, ...patch };
      }),
    }));
  }

  function addCustomField() {
    const id = newCustomFieldId();
    setConfig((current) => ({
      ...current,
      fields: [
        ...current.fields,
        {
          id,
          section,
          kind: "custom",
          type: "texto_corto",
          label_es: "Campo nuevo",
          label_en: "New field",
          help_es: "",
          help_en: "",
          visible: true,
          required: false,
          locked: false,
          order: nextOrder(current, section),
          options: [],
          deleted: false,
        },
      ],
    }));
  }

  async function save() {
    setSaving(true);
    setError("");
    setMessage("");
    const result = await saveArtistFormConfig(mergeFormConfig(config));
    setSaving(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    const next = mergeFormConfig(config);
    setConfig(next);
    setSaved(next);
    setMessage("Formulario guardado. Los artistas verán estos cambios en el registro y en su ficha.");
  }

  if (!isSuperadmin) {
    return <p className="text-sm text-muted-foreground">Solo el superadministrador puede editar el formulario de artistas.</p>;
  }
  if (loading) return <p className="text-sm text-muted-foreground">Cargando formulario...</p>;

  return (
    <div className="space-y-8">
      <div>
        <p className="eyebrow">Superadmin</p>
        <h2 className="mt-2 font-display text-4xl">Formulario de artistas</h2>
        <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
          Muestra u oculta campos, cámbiales el nombre, márcalos como obligatorios y agrega campos nuevos.
          Ocultar un campo no borra los datos: el equipo los sigue viendo en Campos ocultos.
          En la ficha, nombres, apellidos y correo siguen bloqueados. En el registro, correo, contraseña y nombre también.
        </p>
      </div>

      {message ? <p className="text-sm text-success">{message}</p> : null}
      {error ? <p className="text-sm text-destructive">{error}</p> : null}

      <div className="flex flex-wrap gap-2">
        {FORM_SECTIONS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSection(item.id)}
            className={`border px-3 py-2 text-[0.68rem] uppercase tracking-[0.14em] ${
              section === item.id ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground"
            }`}
          >
            {item.es}
          </button>
        ))}
      </div>

      <div className="grid gap-8 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        <section className="space-y-4">
          {sectionFields.map((field, index) => (
            <article key={field.id} className="border border-border bg-stage p-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs uppercase tracking-[0.14em] text-muted-foreground">
                  {field.kind === "custom" ? "Campo personalizado" : "Campo actual"}
                  {field.locked ? " · bloqueado" : ""}
                  {!field.visible ? " · oculto" : ""}
                </p>
                <div className="flex gap-2">
                  <button type="button" className="border border-border px-2 py-1 text-xs" disabled={index === 0} onClick={() => setConfig(moveField(config, field.id, -1))}>
                    Subir
                  </button>
                  <button
                    type="button"
                    className="border border-border px-2 py-1 text-xs"
                    disabled={index === sectionFields.length - 1}
                    onClick={() => setConfig(moveField(config, field.id, 1))}
                  >
                    Bajar
                  </button>
                </div>
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                <label className="text-sm">
                  Nombre en español
                  <input className={`${fieldClass} mt-1`} value={field.label_es} onChange={(event) => updateField(field.id, { label_es: event.target.value })} />
                </label>
                <label className="text-sm">
                  Nombre en inglés
                  <input className={`${fieldClass} mt-1`} value={field.label_en} onChange={(event) => updateField(field.id, { label_en: event.target.value })} />
                </label>
                <label className="text-sm">
                  Ayuda en español
                  <input className={`${fieldClass} mt-1`} value={field.help_es} onChange={(event) => updateField(field.id, { help_es: event.target.value })} />
                </label>
                <label className="text-sm">
                  Ayuda en inglés
                  <input className={`${fieldClass} mt-1`} value={field.help_en} onChange={(event) => updateField(field.id, { help_en: event.target.value })} />
                </label>
                {field.kind === "custom" ? (
                  <>
                    <label className="text-sm">
                      Tipo
                      <select
                        className={`${fieldClass} mt-1`}
                        value={field.type}
                        onChange={(event) => updateField(field.id, { type: event.target.value as CustomFieldType })}
                      >
                        {CUSTOM_FIELD_TYPES.map((item) => (
                          <option key={item.id} value={item.id}>{item.es}</option>
                        ))}
                      </select>
                    </label>
                    <label className="text-sm">
                      Sección
                      <select
                        className={`${fieldClass} mt-1`}
                        value={field.section}
                        onChange={(event) => updateField(field.id, { section: event.target.value as FormSectionId, order: nextOrder(config, event.target.value as FormSectionId) })}
                      >
                        {FORM_SECTIONS.map((item) => (
                          <option key={item.id} value={item.id}>{item.es}</option>
                        ))}
                      </select>
                    </label>
                  </>
                ) : null}
              </div>
              {field.kind === "custom" && (field.type === "lista" || field.type === "lista_multiple") ? (
                <label className="mt-3 block text-sm">
                  Opciones (una por línea)
                  <textarea
                    className={`${fieldClass} mt-1`}
                    rows={4}
                    value={field.options.map((item) => item.es).join("\n")}
                    onChange={(event) =>
                      updateField(field.id, {
                        options: event.target.value
                          .split("\n")
                          .map((line) => line.trim())
                          .filter(Boolean)
                          .map((line) => ({ value: line, es: line, en: line })),
                      })
                    }
                  />
                </label>
              ) : null}
              <div className="mt-3 flex flex-wrap gap-4 text-sm">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={field.visible}
                    disabled={field.locked}
                    onChange={(event) => updateField(field.id, { visible: event.target.checked })}
                  />
                  Visible
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={field.required}
                    disabled={field.locked}
                    onChange={(event) => updateField(field.id, { required: event.target.checked })}
                  />
                  Obligatorio
                </label>
                {field.kind === "custom" ? (
                  <button
                    type="button"
                    className="text-destructive"
                    onClick={() => updateField(field.id, { deleted: true, visible: false })}
                  >
                    Quitar campo
                  </button>
                ) : null}
              </div>
            </article>
          ))}
          <Button variant="luxOutline" onClick={addCustomField}>Agregar campo en esta sección</Button>
        </section>

        <section className="border border-border bg-stage p-4">
          <h3 className="mb-4 font-display text-2xl">Vista previa</h3>
          <div className="max-h-[80vh] overflow-auto pr-1">
            {section === "registro" ? (
              <RegisterPreview config={config} />
            ) : (
            <ArtistFichaForm
              profile={previewProfile}
              config={config}
              documents={[]}
              photoItems={[]}
              cvMeta={null}
              fieldClass={fieldClass}
              tr={(es) => es}
              uploading={false}
              otherType="examen_medico"
              otherName=""
              groupKind="no"
              groupEmails=""
              groupName=""
              onUpdate={(key, value) => setPreviewProfile((current) => ({ ...current, [key]: value }))}
              onLanguage={(index, value) => {
                const next = [...(previewProfile.language_levels ?? [])];
                next[index] = value;
                setPreviewProfile({ ...previewProfile, language_levels: next });
              }}
              onCustom={(id, value) =>
                setPreviewProfile((current) => ({
                  ...current,
                  custom_fields: { ...(current.custom_fields ?? {}), [id]: value },
                }))
              }
              onCustomFile={() => undefined}
              onPhotoFiles={() => undefined}
              onMainPhoto={() => undefined}
              onDeletePhoto={() => undefined}
              onDocumentFiles={() => undefined}
              onOpenDocument={() => undefined}
              onDeleteDocument={() => undefined}
              onDeleteCv={() => undefined}
              onOtherType={() => undefined}
              onOtherName={() => undefined}
              onGroupKind={() => undefined}
              onGroupEmails={() => undefined}
              onGroupName={() => undefined}
            />
            )}
          </div>
        </section>
      </div>

      <div className="flex flex-wrap gap-3">
        <Button variant="lux" disabled={!dirty || saving} onClick={() => void save()}>
          {saving ? "Guardando..." : "Guardar cambios"}
        </Button>
        <Button
          variant="luxOutline"
          disabled={!dirty}
          onClick={() => setConfig(saved)}
        >
          Descartar cambios
        </Button>
      </div>
      <UnsavedGuard dirty={dirty} onLeave={() => setConfig(saved)} />
    </div>
  );
}

function RegisterPreview({ config }: { config: ArtistFormConfig }) {
  const fields = fieldsInSection(config, "registro");
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">Así se verá el registro público en /register.</p>
      {fields.map((field) =>
        field.kind === "custom" ? (
          <CustomFieldInput
            key={field.id}
            field={field}
            value={field.type === "si_no" ? false : ""}
            onChange={() => undefined}
            className={fieldClass}
            tr={(es) => es}
          />
        ) : (
          <label key={field.id} className="block text-sm">
            {fieldLabel(field, (es) => es)}
            <input
              className={`${fieldClass} mt-1`}
              type={field.id === "register_password" ? "password" : field.id === "register_email" ? "email" : "text"}
              readOnly
              placeholder={fieldLabel(field, (es) => es)}
            />
          </label>
        ),
      )}
    </div>
  );
}
