"use client";

import { ChevronDown } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LANGUAGES, useLang, type Lang } from "@/i18n/lang";
import { cn } from "@/lib/utils";

export function LanguageSwitch({ className }: { className?: string }) {
  const { lang, setLang, tr } = useLang();
  const current = LANGUAGES.find((item) => item.value === lang) ?? LANGUAGES[0];
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger
        aria-label={`${tr("Idioma", "Language")}: ${current.name}`}
        className={cn(
          "inline-flex min-h-10 shrink-0 items-center gap-1.5 px-2 text-[0.68rem] tracking-[0.24em] text-foreground transition-colors hover:text-foreground/70 focus-visible:outline-2 focus-visible:outline-foreground",
          className,
        )}
      >
        <span className="underline decoration-primary decoration-2 underline-offset-8">{current.label}</span>
        <ChevronDown className="size-3.5" strokeWidth={1.25} aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-44 rounded-none border-border">
        <DropdownMenuRadioGroup value={lang} onValueChange={(value) => setLang(value as Lang)}>
          {LANGUAGES.map((item) => (
            <DropdownMenuRadioItem key={item.value} value={item.value} lang={item.value} className="rounded-none py-2 text-sm">
              {item.name}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
