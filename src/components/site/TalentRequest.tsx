"use client";

import { ArrowUpRight } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { useLang } from "@/i18n/lang";

type TalentValue = "dancers" | "musicians" | "acrobats" | "technicians";

export function TalentRequest({
  category,
  cover = false,
  proposal = false,
  outline = false,
  label,
}: {
  category?: TalentValue;
  cover?: boolean;
  proposal?: boolean;
  outline?: boolean;
  label?: { es: string; en: string };
}) {
  const { tr, l } = useLang();
  const buttonLabel = label ? l(label) : proposal ? tr("Solicitar una propuesta", "Request a proposal") : tr("Solicita un talento", "Request talent");
  const { contact } = siteConfig;
  const mailto = `mailto:${contact.talentRequestsEmail}?subject=${encodeURIComponent(
    proposal ? "Solicitud de propuesta — Vivo Talent Agency" : "Solicitud de talento — Vivo Talent Agency",
  )}`;

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          variant={cover || outline ? "luxOutline" : proposal ? "lux" : "brand"}
          size="xl"
          className={
            cover
              ? "group min-w-0 w-full px-2 text-[0.55rem] tracking-[0.08em] sm:w-auto sm:px-8 sm:text-[0.7rem] sm:tracking-[0.24em] [&>svg]:hidden sm:[&>svg]:inline-block"
              : proposal
                ? "w-full bg-primary px-6 text-[0.65rem] text-primary-foreground hover:bg-primary/90 sm:w-auto"
                : outline
                  ? "w-full border-primary/80 bg-transparent px-6 text-[0.65rem] text-foreground hover:border-primary hover:bg-primary/15 hover:text-foreground sm:w-auto"
                  : "mt-9 w-full self-start px-4 text-[0.65rem] sm:w-auto"
          }
        >
          {buttonLabel}
          <ArrowUpRight aria-hidden="true" />
        </Button>
      </DialogTrigger>
      <DialogContent
        data-testid="talent-request-dialog"
        className="max-h-[92svh] w-[calc(100%_-_2rem)] max-w-xl overflow-x-hidden overflow-y-auto border-foreground/15 bg-stage p-6 text-foreground sm:rounded-none sm:p-9"
      >
        <span className="eyebrow-stage pr-8">Vivo Talent Agency</span>
        <DialogTitle className="font-display text-4xl font-normal leading-tight">
          {buttonLabel}
        </DialogTitle>
        <DialogDescription className="text-sm leading-relaxed text-muted-foreground">
          {tr(
            "Cuéntanos qué necesitas para tu próximo evento. Escríbenos por WhatsApp o correo y nuestro equipo te responderá.",
            "Tell us what you need for your next event. Write to us on WhatsApp or email and our team will reply.",
          )}
        </DialogDescription>
        {category ? (
          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
            {tr("Talento", "Talent")}: {category}
          </p>
        ) : null}
        <div className="mt-2 flex flex-col gap-3">
          <Button asChild variant="lux" size="xl" className="w-full">
            <a href={contact.whatsappUrl} target="_blank" rel="noopener noreferrer">
              WhatsApp
              <ArrowUpRight aria-hidden="true" />
            </a>
          </Button>
          <Button asChild variant="luxOutline" size="xl" className="h-auto min-h-13 w-full whitespace-normal break-all px-4 py-3 text-[0.62rem] tracking-[0.08em] sm:tracking-[0.16em]">
            <a href={mailto}>
              {contact.talentRequestsEmail}
              <ArrowUpRight aria-hidden="true" />
            </a>
          </Button>
        </div>
        <p className="text-center text-xs text-muted-foreground">
          {contact.addressLine}
          <br />
          {contact.cityLine}
        </p>
      </DialogContent>
    </Dialog>
  );
}
