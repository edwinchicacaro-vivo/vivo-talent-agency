"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { COUNTRY_DIALS, countryFlag, findCountryByDial } from "@/lib/countries";

function splitPhone(value: string) {
  const country = findCountryByDial(value) ?? COUNTRY_DIALS.find((item) => item.iso === "CO")!;
  const national = value.startsWith("+" + country.dial) ? value.slice(country.dial.length + 1) : value.replace(/^\+\d+/, "");
  return { country, national: national.replace(/[^\d]/g, "") };
}

export function PhoneField({
  label,
  value,
  onChange,
  className,
  searchLabel,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  className: string;
  searchLabel: string;
}) {
  const parsed = splitPhone(value || "");
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    function onPointer(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousedown", onPointer);
    };
  }, [open]);
  const [iso, setIso] = useState(parsed.country.iso);
  const country = COUNTRY_DIALS.find((item) => item.iso === iso) ?? parsed.country;
  const matches = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return COUNTRY_DIALS;
    return COUNTRY_DIALS.filter((item) => `${item.es} ${item.en} ${item.dial} ${item.iso}`.toLowerCase().includes(needle));
  }, [query]);

  function emit(nextIso: string, national: string) {
    const next = COUNTRY_DIALS.find((item) => item.iso === nextIso) ?? country;
    const digits = national.replace(/[^\d]/g, "");
    onChange(digits ? `+${next.dial}${digits}` : "");
  }

  return (
    <div ref={rootRef}>
      <p className="mb-1 text-sm text-foreground/80">{label}</p>
      <div className="flex min-w-0 gap-2">
        <button
          type="button"
          className="w-[7.5rem] shrink-0 border border-input bg-background px-2 py-2 text-left text-sm text-foreground"
          onClick={() => setOpen((current) => !current)}
          aria-expanded={open}
        >
          {countryFlag(country.iso)} +{country.dial}
        </button>
        <input
          value={parsed.national}
          onChange={(event) => emit(country.iso, event.target.value)}
          className={`${className} min-w-0 flex-1`}
          inputMode="tel"
        />
      </div>
      {open ? (
        <div className="mt-2 border border-border bg-stage p-2">
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={searchLabel}
            className={className}
          />
          <ul className="mt-2 max-h-48 overflow-y-auto">
            {matches.map((item) => (
              <li key={item.iso}>
                <button
                  type="button"
                  className="flex w-full items-center gap-2 px-2 py-1.5 text-left text-sm hover:bg-muted"
                  onClick={() => {
                    setIso(item.iso);
                    emit(item.iso, parsed.national);
                    setOpen(false);
                    setQuery("");
                  }}
                >
                  <span>{countryFlag(item.iso)}</span>
                  <span className="flex-1">{item.es}</span>
                  <span className="text-muted-foreground">+{item.dial}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
