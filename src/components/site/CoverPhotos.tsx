"use client";

import { useEffect, useState, useSyncExternalStore, type CSSProperties } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { siteConfig } from "@/config/site";
import { useLang } from "@/i18n/lang";
import { useSiteContent } from "@/lib/site-content";
import { siteImageUnoptimized } from "@/lib/site-image";
import { cn } from "@/lib/utils";

function subscribeReducedMotion(onStoreChange: () => void) {
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  media.addEventListener("change", onStoreChange);
  return () => media.removeEventListener("change", onStoreChange);
}

function getReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function subscribeMounted() {
  return () => {};
}

/** Home cover: photographs that fade into one another, with controls to stop or step through them. */
export function CoverPhotos({ onActiveChange }: { onActiveChange?: (index: number) => void }) {
  const { tr, l } = useLang();
  const { image, text } = useSiteContent();
  const slides = siteConfig.images.cover.map((slide, index) => ({
    ...slide,
    src: image(`hero.cover.${index + 1}`) || slide.src,
    es: text(`hero.cover.${index + 1}`).es,
    en: text(`hero.cover.${index + 1}`).en,
  }));
  const [{ active, previous }, setSlide] = useState<{ active: number; previous: number | null }>({ active: 0, previous: null });
  const reducedMotion = useSyncExternalStore(subscribeReducedMotion, getReducedMotion, () => true);
  const ready = useSyncExternalStore(subscribeMounted, () => true, () => false);
  const [paused, setPaused] = useState(false);
  const playing = ready && !reducedMotion && !paused;

  useEffect(() => {
    onActiveChange?.(active);
  }, [active, onActiveChange]);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setSlide((current) => ({ previous: current.active, active: (current.active + 1) % slides.length }));
    }, 4500);
    return () => window.clearInterval(timer);
  }, [playing, slides.length]);

  function step(direction: number) {
    setPaused(true);
    setSlide((current) => ({ previous: current.active, active: (current.active + direction + slides.length) % slides.length }));
  }

  const control = "inline-flex size-11 items-center justify-center text-foreground/80 transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-foreground";

  return (
    <>
      <div className="cover-gallery absolute inset-y-0 right-0" data-testid="cover-photos">
        {slides.map((slide, index) => {
          const isActive = active === index;
          const isMoving = isActive || previous === index;
          return (
            <div
              key={`${slide.src}-${index}`}
              aria-hidden={!isActive}
              className={cn("cover-photo absolute inset-0 overflow-hidden", isActive && "is-active")}
            >
              <Image
                src={slide.src}
                alt={l(slide)}
                fill
                priority={index === 0}
                sizes="(min-width: 1024px) 192vw, 200vw"
                quality={90}
                unoptimized={siteImageUnoptimized(slide.src)}
                className={cn("cover-img object-cover", isMoving && "cover-drift")}
                style={{
                  "--cover-pos": slide.position,
                  "--cover-pos-mobile": "mobilePosition" in slide ? slide.mobilePosition : slide.position,
                  "--cover-y-mobile": "mobileOffsetY" in slide ? slide.mobileOffsetY : "0%",
                  "--cover-y-desktop": "desktopOffsetY" in slide ? slide.desktopOffsetY : "0%",
                  animationPlayState: playing ? "running" : "paused",
                } as CSSProperties}
              />
            </div>
          );
        })}
      </div>
      {ready ? (
        <div
          role="group"
          aria-label={tr("Fotografías de portada", "Cover photographs")}
          className="absolute bottom-5 right-3 z-20 flex items-center lg:right-8"
        >
          <button type="button" className={control} aria-label={tr("Foto anterior", "Previous photo")} onClick={() => step(-1)}>
            <ChevronLeft className="size-4" strokeWidth={1.25} />
          </button>
          <span className="min-w-10 text-center text-[0.68rem] tabular-nums tracking-[0.2em] text-foreground/80" data-testid="cover-count">
            {active + 1} / {slides.length}
          </span>
          <button type="button" className={control} aria-label={tr("Foto siguiente", "Next photo")} onClick={() => step(1)}>
            <ChevronRight className="size-4" strokeWidth={1.25} />
          </button>
          <button
            type="button"
            className={control}
            aria-label={playing ? tr("Pausar fotografías", "Pause photographs") : tr("Reproducir fotografías", "Play photographs")}
            onClick={() => setPaused((v) => !v)}
          >
            {playing ? <Pause className="size-3.5" strokeWidth={1.25} /> : <Play className="size-3.5" strokeWidth={1.25} />}
          </button>
        </div>
      ) : null}
    </>
  );
}
