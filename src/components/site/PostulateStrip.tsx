"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { useLang } from "@/i18n/lang";
import { useSiteContent } from "@/lib/site-content";
import { siteImageUnoptimized } from "@/lib/site-image";
import { cn } from "@/lib/utils";

const PHOTOS = [
  {
    src: "/media/postulate-salsa-pareja.webp",
    position: "50% 28%",
    ken: "postulate-ken-a",
    es: "Pareja de salsa en un paso de baile",
    en: "Salsa couple in a dance pose",
  },
  {
    src: "/media/postulate-tango-pareja.webp",
    position: "50% 22%",
    ken: "postulate-ken-b",
    es: "Pareja de tango en un giro",
    en: "Tango couple in a turn",
  },
  {
    src: "/media/postulate-show-plumas.webp",
    position: "70% 0%",
    ken: "postulate-ken-c",
    es: "Artista de show con tocado de plumas",
    en: "Show performer wearing a feather headdress",
  },
  {
    src: "/media/postulate-danza-contemporanea.webp",
    position: "50% 32%",
    ken: "postulate-ken-d",
    es: "Bailarina de danza contemporánea",
    en: "Contemporary dancer",
  },
  {
    src: "/media/postulate-presentador.webp",
    position: "50% 32%",
    ken: "postulate-ken-e",
    es: "Presentador con micrófono en escena",
    en: "Host with a microphone on stage",
  },
  {
    src: "/media/postulate-personaje-sombrero.webp",
    position: "50% 0%",
    ken: "postulate-ken-f",
    es: "Artista caracterizado con sombrero y chaqueta de lentejuelas",
    en: "Character performer in a hat and sequined jacket",
  },
] as const;

const SPARKS = [
  { left: "12%", top: "22%", delay: "0s" },
  { left: "28%", top: "68%", delay: "1.4s" },
  { left: "47%", top: "18%", delay: "2.6s" },
  { left: "63%", top: "74%", delay: "0.8s" },
  { left: "81%", top: "30%", delay: "3.2s" },
  { left: "91%", top: "58%", delay: "1.9s" },
] as const;

function subscribeReducedMotion(onStoreChange: () => void) {
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  media.addEventListener("change", onStoreChange);
  return () => media.removeEventListener("change", onStoreChange);
}

function getReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function PostulateStrip() {
  const { l } = useLang();
  const { image, text } = useSiteContent();
  const photos = PHOTOS.map((photo, index) => ({
    ...photo,
    src: image(`post.photo.${index + 1}`) || photo.src,
    es: text(`post.photo.${index + 1}`).es,
    en: text(`post.photo.${index + 1}`).en,
  }));
  const stripRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const reducedMotion = useSyncExternalStore(subscribeReducedMotion, getReducedMotion, () => true);
  const motionOn = inView && !reducedMotion;

  useEffect(() => {
    const node = stripRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.2 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={stripRef}
      className={cn(
        "postulate-strip relative mt-5 flex snap-x snap-mandatory gap-1 overflow-x-auto lg:mt-6 lg:grid lg:grid-cols-6 lg:overflow-visible",
        inView && "is-visible",
        !motionOn && "is-paused",
        reducedMotion && "is-static",
      )}
    >
      {photos.map((photo, index) => (
        <figure
          key={photo.src}
          className="postulate-panel relative h-[260px] w-[43vw] shrink-0 snap-start overflow-hidden bg-stage lg:h-[460px] lg:w-auto"
          style={{ animationDelay: reducedMotion ? "0ms" : `${index * 120}ms` }}
        >
          <div className="postulate-frame absolute inset-0">
            <div className={cn("postulate-ken absolute inset-[-6%]", motionOn && photo.ken)}>
              <Image
                src={photo.src}
                alt={l(photo)}
                fill
                sizes="(min-width: 1024px) 17vw, 43vw"
                priority={index === 0}
                loading={index === 0 ? "eager" : "lazy"}
                unoptimized={siteImageUnoptimized(photo.src)}
                className="object-cover"
                style={{ objectPosition: photo.position }}
              />
            </div>
          </div>
        </figure>
      ))}
      {motionOn ? (
        <>
          <div className="postulate-sheen pointer-events-none absolute inset-0" aria-hidden="true" />
          {SPARKS.map((spark) => (
            <span
              key={`${spark.left}-${spark.top}`}
              className="postulate-spark pointer-events-none absolute"
              style={{ left: spark.left, top: spark.top, animationDelay: spark.delay }}
              aria-hidden="true"
            />
          ))}
        </>
      ) : null}
    </div>
  );
}
