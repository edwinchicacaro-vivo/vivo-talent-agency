"use client";

import { ChipGroup, SelectField, TextField } from "@/components/artist/FichaFields";
import { DatePicker } from "@/components/artist/DatePicker";
import {
  asCustomAnswers,
  fieldHelp,
  fieldLabel,
  type CustomFieldAnswers,
  type CustomFieldValue,
  type FormFieldConfig,
} from "@/lib/artist-form-config";

export function CustomFieldInputs({
  fields,
  answers,
  onChange,
  className,
  tr,
  disabled,
  onFile,
}: {
  fields: FormFieldConfig[];
  answers: CustomFieldAnswers;
  onChange: (id: string, value: CustomFieldValue) => void;
  className: string;
  tr: (es: string, en: string) => string;
  disabled?: boolean;
  onFile?: (field: FormFieldConfig, file: File) => void;
}) {
  if (fields.length === 0) return null;
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {fields.map((field) => (
        <div key={field.id} className={field.type === "texto_largo" || field.type === "lista_multiple" ? "md:col-span-2" : undefined}>
          <CustomFieldInput
            field={field}
            value={answers[field.id]}
            onChange={(value) => onChange(field.id, value)}
            className={className}
            tr={tr}
            disabled={disabled}
            onFile={onFile}
          />
        </div>
      ))}
    </div>
  );
}

export function CustomFieldInput({
  field,
  value,
  onChange,
  className,
  tr,
  disabled,
  onFile,
}: {
  field: FormFieldConfig;
  value: CustomFieldValue | undefined;
  onChange: (value: CustomFieldValue) => void;
  className: string;
  tr: (es: string, en: string) => string;
  disabled?: boolean;
  onFile?: (field: FormFieldConfig, file: File) => void;
}) {
  const label = `${fieldLabel(field, tr)}${field.required ? " *" : ""}`;
  const help = fieldHelp(field, tr);
  if (field.type === "texto_largo") {
    return (
      <label className="block text-sm text-foreground/80">
        {label}
        <textarea
          value={typeof value === "string" ? value : ""}
          onChange={(event) => onChange(event.target.value)}
          rows={4}
          disabled={disabled}
          className={`${className} mt-1`}
        />
        {help ? <span className="mt-1 block text-xs text-muted-foreground">{help}</span> : null}
      </label>
    );
  }
  if (field.type === "numero") {
    return (
      <TextField
        label={label}
        value={value == null ? "" : String(value)}
        onChange={(next) => onChange(next === "" ? null : Number(next))}
        className={className}
        type="number"
        hint={help}
      />
    );
  }
  if (field.type === "fecha") {
    return (
      <DatePicker
        label={label}
        value={typeof value === "string" ? value.slice(0, 10) : ""}
        onChange={(iso) => onChange(iso)}
        className={className}
        hint={help || "dd/mm/aaaa"}
      />
    );
  }
  if (field.type === "si_no") {
    return (
      <label className="flex items-center gap-3 text-sm">
        <input
          type="checkbox"
          checked={Boolean(value)}
          disabled={disabled}
          onChange={(event) => onChange(event.target.checked)}
        />
        <span>
          {label}
          {help ? <span className="mt-1 block text-xs text-muted-foreground">{help}</span> : null}
        </span>
      </label>
    );
  }
  if (field.type === "lista") {
    return (
      <SelectField
        label={label}
        value={typeof value === "string" ? value : ""}
        onChange={(next) => onChange(next)}
        className={className}
        placeholder={tr("Selecciona...", "Select...")}
        options={field.options.map((item) => ({ value: item.value, label: tr(item.es, item.en) }))}
      />
    );
  }
  if (field.type === "lista_multiple") {
    const selected = Array.isArray(value) ? value : [];
    return (
      <ChipGroup
        label={label}
        options={field.options.map((item) => ({ value: item.value, label: tr(item.es, item.en) }))}
        value={selected}
        onChange={(next) => onChange(next)}
      />
    );
  }
  if (field.type === "archivo") {
    return (
      <label className="block text-sm text-foreground/80">
        {label}
        <input
          type="file"
          disabled={disabled}
          className={`${className} mt-1`}
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file && onFile) onFile(field, file);
            event.target.value = "";
          }}
        />
        {typeof value === "string" && value ? (
          <span className="mt-1 block text-xs text-muted-foreground">{value.split("/").pop()}</span>
        ) : null}
        {help ? <span className="mt-1 block text-xs text-muted-foreground">{help}</span> : null}
      </label>
    );
  }
  return (
    <TextField
      label={label}
      value={typeof value === "string" ? value : ""}
      onChange={(next) => onChange(next)}
      className={className}
      hint={help}
    />
  );
}

export function answersFromProfile(customFields: unknown) {
  return asCustomAnswers(customFields);
}
