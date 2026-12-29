"use client";

import { useEffect, useRef, useState } from "react";

export function PhotoGallery({
  photos,
  startIndex,
  onClose,
}: {
  photos: string[];
  startIndex: number;
  onClose: () => void;
}) {
  const [index, setIndex] = useState(startIndex);
  const touchX = useRef<number | null>(null);

  function go(delta: number) {
    setIndex((current) => (current + delta + photos.length) % photos.length);
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowRight") go(1);
      if (event.key === "ArrowLeft") go(-1);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (photos.length === 0) return null;
  const current = photos[index] ?? photos[0];

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-background p-4 text-foreground" role="dialog" aria-modal="true">
      <div className="flex items-center justify-between text-sm text-foreground">
        <span>{index + 1} / {photos.length}</span>
        <button type="button" className="border border-border px-3 py-1 text-xs uppercase tracking-[0.16em]" onClick={onClose}>
          Cerrar
        </button>
      </div>
      <div
        className="relative flex min-h-0 flex-1 items-center justify-center"
        onTouchStart={(event) => {
          touchX.current = event.changedTouches[0]?.clientX ?? null;
        }}
        onTouchEnd={(event) => {
          const start = touchX.current;
          const end = event.changedTouches[0]?.clientX;
          if (start == null || end == null) return;
          if (end - start > 40) go(-1);
          if (start - end > 40) go(1);
        }}
      >
        <button type="button" className="absolute left-2 z-10 border border-border bg-stage px-3 py-2 text-foreground" onClick={() => go(-1)} aria-label="Anterior">
          ‹
        </button>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={current} alt="" className="max-h-full max-w-full object-contain" />
        <button type="button" className="absolute right-2 z-10 border border-border bg-stage px-3 py-2 text-foreground" onClick={() => go(1)} aria-label="Siguiente">
          ›
        </button>
      </div>
      <div className="mt-3 flex gap-2 overflow-x-auto">
        {photos.map((url, photoIndex) => (
          <button key={`${url}-${photoIndex}`} type="button" onClick={() => setIndex(photoIndex)} className={photoIndex === index ? "border border-primary" : "border border-transparent"}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={url} alt="" className="h-14 w-14 object-cover" />
          </button>
        ))}
      </div>
    </div>
  );
}
