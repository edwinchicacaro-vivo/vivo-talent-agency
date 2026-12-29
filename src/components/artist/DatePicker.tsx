"use client";

import { useEffect, useMemo, useState } from "react";
import { isoToDisplayDate } from "@/lib/artist-ficha";

const MONTHS = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
const WEEKDAYS = ["L", "M", "X", "J", "V", "S", "D"];

function parseIso(value: string) {
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return null;
  return { year: Number(match[1]), month: Number(match[2]) - 1, day: Number(match[3]) };
}

function toIso(year: number, month: number, day: number) {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function DatePicker({
  label,
  value,
  onChange,
  className,
  hint = "dd/mm/aaaa",
}: {
  label: string;
  value: string;
  onChange: (iso: string) => void;
  className: string;
  hint?: string;
}) {
  const selected = parseIso(value.slice(0, 10));
  const currentYear = new Date().getFullYear();
  const [open, setOpen] = useState(false);
  const [year, setYear] = useState(selected?.year ?? currentYear);
  const [month, setMonth] = useState(selected?.month ?? new Date().getMonth());
  const years = useMemo(() => Array.from({ length: 90 }, (_, index) => currentYear - 80 + index), [currentYear]);

  const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = [...Array(firstWeekday).fill(null), ...Array.from({ length: daysInMonth }, (_, index) => index + 1)];

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  function openPicker() {
    const next = parseIso(value.slice(0, 10));
    setYear(next?.year ?? currentYear);
    setMonth(next?.month ?? new Date().getMonth());
    setOpen(true);
  }

  return (
    <div className="relative">
      <p className="mb-1 text-sm text-foreground/80">{label}</p>
      <button type="button" className={`${className} text-left`} onClick={openPicker}>
        {isoToDisplayDate(value) || "dd/mm/aaaa"}
      </button>
      {hint ? <span className="mt-1 block text-xs text-muted-foreground">{hint}</span> : null}
      {open ? (
        <div className="absolute z-30 mt-2 w-72 border border-border bg-stage p-3 shadow-lg">
          <div className="mb-3 flex gap-2">
            <select className={className} value={month} onChange={(event) => setMonth(Number(event.target.value))} aria-label="Mes">
              {MONTHS.map((name, index) => (
                <option key={name} value={index}>{name}</option>
              ))}
            </select>
            <select className={className} value={year} onChange={(event) => setYear(Number(event.target.value))} aria-label="Año">
              {years.map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center text-xs text-muted-foreground">
            {WEEKDAYS.map((day) => <span key={day}>{day}</span>)}
          </div>
          <div className="mt-1 grid grid-cols-7 gap-1">
            {cells.map((day, index) => {
              if (!day) return <span key={`empty-${index}`} />;
              const iso = toIso(year, month, day);
              const active = value.slice(0, 10) === iso;
              return (
                <button
                  key={iso}
                  type="button"
                  className={`h-8 text-sm ${active ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}
                  onClick={() => {
                    onChange(iso);
                    setOpen(false);
                  }}
                >
                  {day}
                </button>
              );
            })}
          </div>
          <button type="button" className="mt-3 text-xs uppercase tracking-[0.14em] text-muted-foreground" onClick={() => setOpen(false)}>
            Cerrar
          </button>
        </div>
      ) : null}
    </div>
  );
}
