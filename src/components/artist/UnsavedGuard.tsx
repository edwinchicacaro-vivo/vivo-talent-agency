"use client";

import { useEffect, useState } from "react";

export function UnsavedGuard({
  dirty,
  onLeave,
}: {
  dirty: boolean;
  onLeave: () => void;
}) {
  const [pending, setPending] = useState<string | null>(null);

  useEffect(() => {
    if (!dirty) return;
    function onBeforeUnload(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = "";
    }
    function onClick(event: MouseEvent) {
      const link = (event.target as HTMLElement | null)?.closest("a");
      if (!link || link.target === "_blank") return;
      const href = link.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("mailto:")) return;
      event.preventDefault();
      event.stopPropagation();
      setPending(href);
    }
    function onPopState() {
      history.pushState(null, "", window.location.href);
      setPending("__back__");
    }
    history.pushState(null, "", window.location.href);
    window.addEventListener("beforeunload", onBeforeUnload);
    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", onPopState);
    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload);
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPopState);
    };
  }, [dirty]);

  if (!pending) return null;
  return (
    <div className="fixed inset-0 z-[60] grid place-items-center bg-foreground/40 p-4">
      <div className="w-full max-w-md border border-border bg-stage p-6">
        <p className="text-sm leading-relaxed">Tienes cambios sin guardar. ¿Seguro que quieres salir sin guardar?</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <button type="button" className="border border-border px-4 py-2 text-xs uppercase tracking-[0.14em]" onClick={() => setPending(null)}>
            Seguir editando
          </button>
          <button
            type="button"
            className="bg-primary px-4 py-2 text-xs uppercase tracking-[0.14em] text-primary-foreground"
            onClick={() => {
              const target = pending;
              setPending(null);
              onLeave();
              if (target === "__back__") history.back();
              else if (target) window.location.href = target;
            }}
          >
            Salir sin guardar
          </button>
        </div>
      </div>
    </div>
  );
}

export function confirmLeave(dirty: boolean, leave: () => void, ask: () => void) {
  if (dirty) ask();
  else leave();
}
