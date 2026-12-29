"use client";

import Image from "next/image";
import { useLang } from "@/i18n/lang";

const PHOTOS = [
  {
    src: "/media/postulate-salsa-pareja.webp",
    position: "50% 28%",
    es: "Pareja de salsa en un paso de baile",
    en: "Salsa couple in a dance pose",
  },
  {
    src: "/media/postulate-tango-pareja.webp",
    position: "50% 22%",
    es: "Pareja de tango en un giro",
    en: "Tango couple in a turn",
  },
  {
    src: "/media/postulate-show-plumas.webp",
    position: "70% 0%",
    es: "Artista de show con tocado de plumas",
    en: "Show performer wearing a feather headdress",
  },
  {
    src: "/media/postulate-danza-contemporanea.webp",
    position: "50% 32%",
    es: "Bailarina de danza contemporánea",
    en: "Contemporary dancer",
  },
  {
    src: "/media/postulate-presentador.webp",
    position: "50% 32%",
    es: "Presentador con micrófono en escena",
    en: "Host with a microphone on stage",
  },
  {
    src: "/media/postulate-personaje-sombrero.webp",
    position: "50% 0%",
    es: "Artista caracterizado con sombrero y chaqueta de lentejuelas",
    en: "Character performer in a hat and sequined jacket",
  },
] as const;

export function PostulateStrip() {
  const { l } = useLang();

  return (
    <div className="mt-5 flex snap-x snap-mandatory gap-1 overflow-x-auto lg:mt-6 lg:grid lg:grid-cols-6 lg:overflow-visible">
      {PHOTOS.map((photo, index) => (
        <figure
          key={photo.src}
          className="relative h-[260px] w-[43vw] shrink-0 snap-start overflow-hidden bg-stage lg:h-[460px] lg:w-auto"
        >
          <Image
            src={photo.src}
            alt={l(photo)}
            fill
            sizes="(min-width: 1024px) 17vw, 43vw"
            priority={index === 0}
            loading={index === 0 ? "eager" : "lazy"}
            className="object-cover transition-transform duration-700 ease-out motion-safe:hover:scale-[1.04]"
            style={{ objectPosition: photo.position }}
          />
        </figure>
      ))}
    </div>
  );
}
