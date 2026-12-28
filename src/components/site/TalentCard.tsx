"use client";

import { ArrowUpRight, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import useEmblaCarousel from "embla-carousel-react";
import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { Category } from "@/config/options";
import { siteConfig } from "@/config/site";
import { useLang } from "@/i18n/lang";
import { TalentRequest } from "@/components/site/TalentRequest";

export type TalentDetailImage = {
  src: string;
  width: number;
  height: number;
  fit: "cover" | "contain";
  position: string;
  mobilePosition?: string;
  collage?: {
    src: string;
    width: number;
    height: number;
    position: string;
    mobilePosition?: string;
    fit?: "cover" | "contain";
    es: string;
    en: string;
  }[];
};

function photoPositionStyle(photo: { position: string; mobilePosition?: string }) {
  return {
    ["--photo-pos" as string]: photo.position,
    ["--photo-pos-mobile" as string]: photo.mobilePosition ?? photo.position,
  };
}

const photoPositionClass =
  "object-cover [object-position:var(--photo-pos-mobile)] lg:[object-position:var(--photo-pos)]";

/** Photo stage fills the fixed modal height; controls and thumbs stay pinned below it. */
const galleryStageClass =
  "talent-gallery-stage flex h-full min-h-0 min-w-0 w-full max-w-full flex-col bg-card";
const galleryFrameClass = "relative min-h-0 w-full flex-1 overflow-clip touch-pan-y bg-card";

type TalentCardProps = {
  category: Category;
  index: number;
  detailImage: TalentDetailImage;
};

function TalentGallery({ images, category }: { images: NonNullable<TalentDetailImage["collage"]>; category: string }) {
  const { tr, l } = useLang();
  const [active, setActive] = useState(0);
  const reducedMotion = useSyncExternalStore(
    (onStoreChange) => {
      const media = window.matchMedia("(prefers-reduced-motion: reduce)");
      media.addEventListener("change", onStoreChange);
      return () => media.removeEventListener("change", onStoreChange);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => true,
  );
  const [paused, setPaused] = useState(false);
  const playing = !reducedMotion && !paused;
  const [stripRef, strip] = useEmblaCarousel({ loop: true, align: "start", duration: 35 });
  useEffect(() => {
    if (!strip) return;
    const select = () => setActive(strip.selectedScrollSnap());
    const pause = () => setPaused(true);
    strip.on("select", select);
    strip.on("pointerDown", pause);
    return () => { strip.off("select", select); strip.off("pointerDown", pause); };
  }, [strip]);
  useEffect(() => {
    if (!playing || !strip) return;
    const timer = window.setInterval(() => strip.scrollNext(), 4500);
    return () => window.clearInterval(timer);
  }, [playing, strip]);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const image = images[active];
  if (!image) return null;
  const move = (direction: number) => {
    setPaused(true);
    if (direction > 0) strip?.scrollNext();
    else strip?.scrollPrev();
  };
  return (
    <div
      data-testid={`talent-${category}-gallery`}
      className={galleryStageClass}
    >
      <div
        data-testid="talent-gallery-frame"
        className={galleryFrameClass}
        onTouchStart={(event) => {
          const touch = event.touches[0];
          if (touch) touchStart.current = { x: touch.clientX, y: touch.clientY };
        }}
        onTouchEnd={(event) => {
          const touch = event.changedTouches[0];
          const start = touchStart.current;
          touchStart.current = null;
          if (!touch || !start) return;
          const dx = touch.clientX - start.x;
          const dy = touch.clientY - start.y;
          if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) move(dx < 0 ? 1 : -1);
        }}
      >
        {images.map((photo, photoIndex) => (
          <Image
            key={photo.src}
            {...(photoIndex === active ? { "data-testid": "talent-gallery-main" } : {})}
            data-gallery-photo={photoIndex}
            src={photo.src}
            alt={photoIndex === active ? l(photo) : ""}
            aria-hidden={photoIndex !== active}
            fill
            sizes="(min-width: 768px) 58vw, 100vw"
            priority={photoIndex === 0}
            style={photoPositionStyle(photo)}
            className={`absolute inset-0 transition-[opacity,filter] duration-[1200ms] ease-in-out motion-reduce:transition-none motion-reduce:blur-none ${photoPositionClass} ${photoIndex === active ? "opacity-100 blur-none" : "opacity-0 blur-[3px]"}`}
          />
        ))}
      </div>
      <div className="talent-gallery-controls flex shrink-0 items-center justify-between gap-2 px-4 py-3">
        <button type="button" aria-label={tr("Foto anterior", "Previous photo")} onClick={() => move(-1)} className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-full border border-foreground/50 bg-stage/40 text-foreground focus-visible:outline-2 focus-visible:outline-foreground">
          <ChevronLeft className="size-5" aria-hidden="true" />
        </button>
        <div className="flex items-center gap-3">
          <span aria-live={playing ? "off" : "polite"} aria-atomic="true" className="text-xs tracking-[0.2em] text-foreground">{String(active + 1).padStart(2, "0")} / {String(images.length).padStart(2, "0")}</span>
          <button type="button" aria-label={playing ? tr("Pausar fotografías", "Pause photos") : tr("Reproducir fotografías", "Play photos")} onClick={() => setPaused((current) => !current)} className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-full border border-foreground/50 bg-stage/40 text-foreground focus-visible:outline-2 focus-visible:outline-foreground">
            {playing ? <Pause className="size-4" aria-hidden="true" /> : <Play className="size-4" aria-hidden="true" />}
          </button>
        </div>
        <button type="button" aria-label={tr("Foto siguiente", "Next photo")} onClick={() => move(1)} className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-full border border-foreground/50 bg-stage/40 text-foreground focus-visible:outline-2 focus-visible:outline-foreground">
          <ChevronRight className="size-5" aria-hidden="true" />
        </button>
      </div>
      <div className="talent-gallery-thumbs shrink-0 px-3 pb-3 sm:px-4 sm:pb-4">
        <div ref={stripRef} data-testid="talent-gallery-strip" className="overflow-hidden">
        <div className="flex touch-pan-y">
        {images.map((photo, photoIndex) => (
          <div key={photo.src} className="min-w-0 flex-[0_0_auto] pr-2 sm:pr-3">
          <button type="button" aria-label={l(photo)} aria-pressed={active === photoIndex} onClick={() => { setPaused(true); strip?.scrollTo(photoIndex); }} className={`talent-gallery-thumb relative block h-[4.25rem] cursor-pointer overflow-clip border-2 transition-opacity focus-visible:outline-2 focus-visible:outline-foreground sm:h-[4.75rem] ${active === photoIndex ? "border-primary-vivid opacity-100" : "border-transparent opacity-60 hover:opacity-100"}`} style={{ aspectRatio: `${photo.width} / ${photo.height}` }}>
            <Image src={photo.src} alt="" fill sizes="12rem" style={photoPositionStyle(photo)} className={photoPositionClass} data-gallery-thumb={photoIndex} />
          </button>
          </div>
        ))}
        </div>
        </div>
      </div>
    </div>
  );
}

export function TalentCard({ category, index, detailImage }: TalentCardProps) {
  const { tr, l } = useLang();
  const title = l(category);
  const openLabel = `${tr("Explorar", "Explore")} ${title}`;
  const photoRef = useRef<HTMLButtonElement>(null);
  const [scrollActive, setScrollActive] = useState(false);

  useEffect(() => {
    const photo = photoRef.current;
    if (!photo) return;
    const touchScreen = window.matchMedia("(hover: none)");
    const observer = new IntersectionObserver(
      ([entry]) => setScrollActive(touchScreen.matches && (entry?.isIntersecting ?? false)),
      { rootMargin: "-25% 0px -25% 0px", threshold: 0 },
    );
    observer.observe(photo);
    return () => observer.disconnect();
  }, []);
  const mobileFraming =
    category.value === "dancers"
      ? "scale-[1.15] origin-[50%_75%]"
      : category.value === "musicians"
        ? "scale-[1.15] origin-[50%_38%]"
        : category.value === "acrobats"
          ? "scale-[1.15] origin-[50%_42%]"
          : "";

  return (
    <Dialog>
      <article className="reveal group flex h-full flex-col">
        <DialogTrigger asChild>
          <button
            ref={photoRef}
            type="button"
            aria-label={openLabel}
            data-testid={`talent-photo-${category.value}`}
            className="talent-card-photo relative block aspect-3/4 w-full cursor-pointer overflow-hidden bg-card text-left focus:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
          >
            <Image
              src={siteConfig.images.categories[category.value]}
              alt={title}
              fill
              sizes="(min-width: 1024px) 25vw, 50vw"
              className={`object-cover transition-all duration-[1600ms] ease-out sm:scale-100 sm:origin-center sm:group-hover:scale-105 group-hover:saturate-100 ${mobileFraming} ${category.value === "technicians" ? "saturate-[0.35]" : "saturate-[0.85]"}`}
            />
            <span className="absolute inset-0 bg-linear-to-t from-stage/75 via-transparent to-transparent" aria-hidden="true" />
            <span className="absolute bottom-5 left-5 text-[0.65rem] tracking-[0.3em] text-foreground/80">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span className="absolute bottom-5 right-4 flex items-center gap-3 text-foreground sm:right-5" aria-hidden="true">
              <span className="h-px w-5 bg-foreground/70 transition-all duration-500 group-hover:w-8 sm:w-7 sm:group-hover:w-11" />
              <span className="grid size-10 place-items-center rounded-full border border-foreground/45 bg-stage/20 backdrop-blur-sm transition-all duration-500 group-hover:border-foreground group-hover:bg-foreground group-hover:text-stage">
                <ArrowUpRight className="size-4 transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
            </span>
          </button>
        </DialogTrigger>

        <h3 className="talent-card-title mt-6 lg:min-h-[4.5rem]">
          <DialogTrigger asChild>
            <button
              type="button"
              aria-label={openLabel}
              data-testid={`talent-title-${category.value}`}
              className="flex w-full cursor-pointer items-start justify-between gap-3 text-left focus:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
            >
              <span className={`font-display text-2xl leading-tight transition-colors duration-300 group-hover:text-primary-vivid group-focus-within:text-primary-vivid motion-reduce:transition-none sm:text-3xl lg:text-[1.65rem] xl:text-3xl ${scrollActive ? "text-primary-vivid" : "text-foreground"}`}>{title}</span>
              <ArrowUpRight className="size-5 shrink-0 text-primary transition-transform duration-500 group-hover:translate-x-1 group-hover:-translate-y-1" aria-hidden="true" />
            </button>
          </DialogTrigger>
        </h3>
      </article>

      <DialogContent
        data-testid={`talent-dialog-${category.value}`}
        className="talent-dialog flex h-[min(760px,92dvh)] max-h-[92dvh] w-[min(1080px,92vw)] max-w-none flex-col gap-0 overflow-hidden border-foreground/15 bg-stage p-0 text-foreground sm:rounded-none md:h-[min(640px,88dvh)] md:max-h-[90dvh] [&>button]:z-20 [&>button]:grid [&>button]:size-10 [&>button]:place-items-center [&>button]:bg-stage/85 [&>button]:text-foreground [&>button]:opacity-100"
      >
        <div className="grid h-full min-h-0 w-full grid-cols-1 grid-rows-[minmax(0,1.15fr)_minmax(0,0.85fr)] md:grid-cols-[1.35fr_1fr] md:grid-rows-1">
          {detailImage.collage ? (
            <TalentGallery images={detailImage.collage} category={category.value} />
          ) : (
          <div className={`${galleryStageClass} talent-gallery-frame-solo`}>
            <div
              data-testid="talent-gallery-frame"
              className={galleryFrameClass}
            >
              <Image
                src={detailImage.src}
                alt={title}
                fill
                sizes="(min-width: 768px) 58vw, 100vw"
                style={photoPositionStyle(detailImage)}
                className={photoPositionClass}
              />
            </div>
          </div>
          )}
          <div className="talent-dialog-copy flex h-full min-h-0 flex-col justify-center overflow-y-auto p-7 sm:p-10 lg:p-12">
            <span className="eyebrow-stage">{String(index + 1).padStart(2, "0")}</span>
            <DialogTitle className="talent-dialog-title mt-5 font-display text-4xl font-normal leading-[1.05] tracking-normal sm:text-5xl">
              {title}
            </DialogTitle>
            <span className="talent-dialog-rule mt-6 h-px w-12 bg-gold/70" aria-hidden="true" />
            <DialogDescription className="talent-dialog-blurb mt-6 text-base leading-relaxed text-muted-foreground">
              {l(category.blurb)}
            </DialogDescription>
            <p className="talent-dialog-specialties mt-7 text-[0.7rem] uppercase leading-loose tracking-[0.16em] text-foreground/65">
              {category.specialties.map((specialty) => l(specialty)).join(" · ")}
            </p>
            <div className="talent-dialog-request">
              <TalentRequest category={category.value as "dancers" | "musicians" | "acrobats" | "technicians"} />
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
