"use client";

import { ARTIST_TEAM } from "@/config/artist-team";
import { useLang } from "@/i18n/lang";

export function ArtistTeam() {
  const { tr } = useLang();

  return (
    <section className="mt-12 border-t border-border pt-10">
      <h2 className="font-display text-3xl sm:text-4xl">{tr("Conoce a tu equipo", "Meet your team")}</h2>
      <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted-foreground">
        {tr(
          "Detrás de cada oportunidad hay un equipo humano que trabaja por tu bienestar y por llevar tu talento a los mejores escenarios del mundo.",
          "Behind every opportunity there is a human team working for your wellbeing and to take your talent to the best stages in the world.",
        )}
      </p>
      <ul className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {ARTIST_TEAM.map((person) => {
          const showPhoto = Boolean(person.photo) && !person.initialsOnly;
          return (
            <li
              key={person.id}
              className="border border-border bg-stage p-5 transition-colors duration-300 hover:border-primary/70"
            >
              <div className="grid size-16 place-items-center rounded-full bg-linear-to-br from-primary/30 via-stage to-primary/10 p-[1px]">
                <div className="grid size-full place-items-center rounded-full border border-primary/80 bg-stage text-sm tracking-[0.14em] text-foreground">
                  {showPhoto ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={person.photo ?? ""} alt="" className="size-full rounded-full object-cover" />
                  ) : (
                    person.initials
                  )}
                </div>
              </div>
              <h3 className="mt-4 font-display text-2xl">{person.name}</h3>
              <p className="mt-1 text-xs uppercase tracking-[0.14em] text-primary">{tr(person.role.es, person.role.en)}</p>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{tr(person.line.es, person.line.en)}</p>
              <a href={`mailto:${person.email}`} className="mt-4 inline-block text-sm underline decoration-primary underline-offset-4">
                {person.email}
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
