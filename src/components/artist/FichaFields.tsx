"use client";

import { useRef, useState } from "react";
import { formatFileSize } from "@/lib/artist-ficha";

export function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border border-border bg-stage p-5 sm:p-6">
      <h2 className="mb-4 font-display text-2xl">{title}</h2>
      {children}
    </section>
  );
}

export function TextField({
  label,
  value,
  onChange,
  className,
  type = "text",
  hint,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  className: string;
  type?: string;
  hint?: string;
}) {
  return (
    <label className="block text-sm text-foreground/80">
      {label}
      <input type={type} value={value} onChange={(event) => onChange(event.target.value)} className={`${className} mt-1`} />
      {hint ? <span className="mt-1 block text-xs text-muted-foreground">{hint}</span> : null}
    </label>
  );
}

export function SelectField({
  label,
  value,
  onChange,
  className,
  options,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  className: string;
  options: { value: string; label: string }[];
  placeholder: string;
}) {
  return (
    <label className="block text-sm text-foreground/80">
      {label}
      <select value={value} onChange={(event) => onChange(event.target.value)} className={`${className} mt-1`}>
        <option value="">{placeholder}</option>
        {options.map((item) => (
          <option key={item.value} value={item.value}>
            {item.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function ColorField({
  label,
  value,
  options,
  otherLabel,
  onChange,
  className,
}: {
  label: string;
  value: string;
  options: readonly string[];
  otherLabel: string;
  onChange: (value: string) => void;
  className: string;
}) {
  const known = options.filter((item) => item !== "Otro");
  const isOther = value !== "" && !known.includes(value);
  const selected = isOther ? "Otro" : value;
  return (
    <div className="space-y-2">
      <label className="block text-sm text-foreground/80">
        {label}
        <select
          value={selected}
          onChange={(event) => onChange(event.target.value === "Otro" ? otherLabel : event.target.value)}
          className={`${className} mt-1`}
        >
          <option value="">Selecciona...</option>
          {options.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </label>
      {selected === "Otro" ? (
        <input
          value={value === otherLabel ? "" : value}
          onChange={(event) => onChange(event.target.value || otherLabel)}
          placeholder={otherLabel}
          className={className}
        />
      ) : null}
    </div>
  );
}

export function DateField({
  label,
  value,
  display,
  onChange,
  className,
  hint,
}: {
  label: string;
  value: string;
  display: string;
  onChange: (iso: string) => void;
  className: string;
  hint?: string;
}) {
  return (
    <label className="block text-sm text-foreground/80">
      {label}
      <span className="relative mt-1 block">
        <input value={display} readOnly className={className} placeholder="dd/mm/aaaa" />
        <input
          type="date"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="absolute inset-0 cursor-pointer opacity-0"
          aria-label={label}
        />
      </span>
      {hint ? <span className="mt-1 block text-xs text-muted-foreground">{hint}</span> : null}
    </label>
  );
}

export function ChipGroup({
  label,
  options,
  value,
  onChange,
  allowCustom = false,
  addLabel = "+ Agregar",
}: {
  label: string;
  options: readonly (string | { value: string; label: string })[];
  value: string[];
  onChange: (value: string[]) => void;
  allowCustom?: boolean;
  addLabel?: string;
}) {
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState("");
  const optionValues = options.map((option) => (typeof option === "string" ? option : option.value));
  const customValues = value.filter((item) => !optionValues.includes(item));
  function toggle(option: string) {
    onChange(value.includes(option) ? value.filter((item) => item !== option) : [...value, option]);
  }
  function addCustom() {
    const next = draft.trim();
    if (!next || value.includes(next)) {
      setDraft("");
      setAdding(false);
      return;
    }
    onChange([...value, next]);
    setDraft("");
    setAdding(false);
  }
  return (
    <div>
      <p className="mb-2 text-sm text-foreground/80">{label}</p>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const optionValue = typeof option === "string" ? option : option.value;
          const optionLabel = typeof option === "string" ? option : option.label;
          const active = value.includes(optionValue);
          return (
            <button
              key={optionValue}
              type="button"
              aria-pressed={active}
              onClick={() => toggle(optionValue)}
              className={`border px-3 py-1.5 text-xs uppercase tracking-[0.12em] ${
                active ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground"
              }`}
            >
              {optionLabel}
            </button>
          );
        })}
        {customValues.map((item) => (
          <button
            key={item}
            type="button"
            className="border border-primary bg-primary px-3 py-1.5 text-xs uppercase tracking-[0.12em] text-primary-foreground"
            onClick={() => onChange(value.filter((entry) => entry !== item))}
          >
            {item} ×
          </button>
        ))}
        {allowCustom ? (
          <button type="button" className="border border-border px-3 py-1.5 text-xs uppercase tracking-[0.12em]" onClick={() => setAdding(true)}>
            {addLabel}
          </button>
        ) : null}
      </div>
      {adding ? (
        <div className="mt-2 flex gap-2">
          <input
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                addCustom();
              }
            }}
            className="w-full border border-input bg-background px-3 py-2 text-foreground"
            placeholder={addLabel}
          />
          <button type="button" className="border border-border px-3 text-xs uppercase tracking-[0.14em]" onClick={addCustom}>
            OK
          </button>
        </div>
      ) : null}
    </div>
  );
}

export function TagField({
  label,
  value,
  onChange,
  placeholder,
  addLabel,
  className,
}: {
  label: string;
  value: string[];
  onChange: (value: string[]) => void;
  placeholder: string;
  addLabel: string;
  className: string;
}) {
  const [draft, setDraft] = useState("");
  function add() {
    const next = draft.trim();
    if (!next || value.includes(next)) {
      setDraft("");
      return;
    }
    onChange([...value, next]);
    setDraft("");
  }
  return (
    <div>
      <p className="mb-2 text-sm text-foreground/80">{label}</p>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              add();
            }
          }}
          placeholder={placeholder}
          className={className}
        />
        <button type="button" onClick={add} className="border border-border px-3 py-2 text-xs uppercase tracking-[0.14em]">
          {addLabel}
        </button>
      </div>
      {value.length > 0 ? (
        <ul className="mt-2 flex flex-wrap gap-2">
          {value.map((item) => (
            <li key={item} className="flex items-center gap-2 border border-border px-2 py-1 text-sm">
              {item}
              <button type="button" aria-label={`${addLabel} ${item}`} onClick={() => onChange(value.filter((entry) => entry !== item))}>
                ×
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

export function AttachmentDrop({
  label,
  hint,
  accept,
  multiple,
  disabled,
  onFiles,
}: {
  label: string;
  hint: string;
  accept: string;
  multiple?: boolean;
  disabled?: boolean;
  onFiles: (files: File[]) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  return (
    <div>
      <p className="mb-2 text-sm text-foreground/80">{label}</p>
      <button
        type="button"
        disabled={disabled}
        onClick={() => inputRef.current?.click()}
        onDragOver={(event) => {
          event.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(event) => {
          event.preventDefault();
          setOver(false);
          onFiles(Array.from(event.dataTransfer.files));
        }}
        className={`w-full border border-dashed px-4 py-6 text-left text-sm ${over ? "border-primary bg-primary/5" : "border-border"}`}
      >
        {hint}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        className="sr-only"
        disabled={disabled}
        onChange={(event) => {
          onFiles(Array.from(event.target.files ?? []));
          event.target.value = "";
        }}
      />
    </div>
  );
}

export function AttachmentRow({
  name,
  size,
  progress,
  preview,
  viewLabel,
  removeLabel,
  onView,
  onRemove,
}: {
  name: string;
  size?: number | null;
  progress?: number | null;
  preview?: string | null;
  viewLabel: string;
  removeLabel: string;
  onView?: () => void;
  onRemove: () => void;
}) {
  return (
    <li className="flex items-center gap-3 border border-border px-3 py-2">
      {preview ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={preview} alt="" className="h-12 w-12 shrink-0 object-cover" />
      ) : (
        <span className="grid h-12 w-12 shrink-0 place-items-center border border-border text-[0.65rem] uppercase tracking-[0.12em] text-muted-foreground">
          PDF
        </span>
      )}
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm">{name}</p>
        <p className="text-xs text-muted-foreground">
          {formatFileSize(size)}
          {progress != null && progress < 100 ? ` · ${progress}%` : ""}
        </p>
        {progress != null && progress < 100 ? (
          <span className="mt-1 block h-1 bg-muted">
            <span className="block h-1 bg-primary" style={{ width: `${progress}%` }} />
          </span>
        ) : null}
      </div>
      {onView ? (
        <button type="button" className="text-xs underline" onClick={onView}>
          {viewLabel}
        </button>
      ) : null}
      <button type="button" aria-label={removeLabel} className="text-lg leading-none text-destructive" onClick={onRemove}>
        ×
      </button>
    </li>
  );
}
