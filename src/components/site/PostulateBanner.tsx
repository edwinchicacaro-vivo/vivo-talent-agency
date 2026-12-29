"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { useLang } from "@/i18n/lang";
import { cn } from "@/lib/utils";

const SLIDES = [
  {
    src: "/media/postulate-salsa-pareja.webp",
    width: 1000,
    height: 1333,
    position: "50% 28%",
    es: "Pareja de salsa en un paso de baile",
    en: "Salsa couple in a dance pose",
  },
  {
    src: "/media/postulate-tango-pareja.webp",
    width: 933,
    height: 1400,
    position: "50% 22%",
    es: "Pareja de tango en un giro",
    en: "Tango couple in a turn",
  },
  {
    src: "/media/postulate-show-plumas.webp",
    width: 1000,
    height: 1360,
    position: "68% 28%",
    es: "Artista de show con tocado de plumas",
    en: "Show performer wearing a feather headdress",
  },
  {
    src: "/media/postulate-danza-contemporanea.webp",
    width: 519,
    height: 850,
    position: "50% 32%",
    es: "Bailarina de danza contemporánea",
    en: "Contemporary dancer",
  },
  {
    src: "/media/postulate-presentador.webp",
    width: 1000,
    height: 1333,
    position: "50% 32%",
    es: "Presentador con micrófono en escena",
    en: "Host with a microphone on stage",
  },
  {
    src: "/media/postulate-personaje-sombrero.webp",
    width: 933,
    height: 1400,
    position: "50% 18%",
    es: "Artista caracterizado con sombrero y chaqueta de lentejuelas",
    en: "Character performer in a hat and sequined jacket",
  },
] as const;

function subscribeReducedMotion(onStoreChange: () => void) {
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  media.addEventListener("change", onStoreChange);
  return () => media.removeEventListener("change", onStoreChange);
}

function getReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function PostulateBanner({ className }: { className?: string }) {
  const { l } = useLang();
  const [active, setActive] = useState(0);
  const reducedMotion = useSyncExternalStore(subscribeReducedMotion, getReducedMotion, () => true);

  useEffect(() => {
    if (reducedMotion) return;
    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % SLIDES.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [reducedMotion]);

  return (
    <div className={cn("relative overflow-hidden bg-stage", className)} aria-hidden={false}>
      {SLIDES.map((slide, index) => {
        const visible = reducedMotion ? index === 0 : index === active;
        return (
          <Image
            key={slide.src}
            src={slide.src}
            alt={l(slide)}
            fill
            sizes="(min-width: 1024px) 40vw, 100vw"
            priority={index === 0}
            loading={index === 0 ? "eager" : "lazy"}
            className={cn(
              "object-cover transition-opacity duration-[1400ms] ease-in-out",
              visible ? "opacity-100" : "opacity-0",
            )}
            style={{ objectPosition: slide.position }}
          />
        );
      })}
      <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/70 via-black/20 to-black/35" />
      <div className="pointer-events-none absolute inset-0 bg-linear-to-r from-primary/15 via-transparent to-transparent" />
    </div>
  );
}
