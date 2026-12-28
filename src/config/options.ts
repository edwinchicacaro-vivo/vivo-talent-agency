import type { Bi } from "@/i18n/lang";
import type { CategoryImageKey } from "@/config/site";

export type Option = { value: string } & Bi;

export type Category = Option & {
  value: CategoryImageKey;
  short: Bi;
  blurb: Bi;
  specialties: Option[];
};

export const CATEGORIES: Category[] = [
  {
    value: "dancers",
    es: "Bailarines",
    en: "Dancers",
    short: { es: "Bailarines", en: "Dancers" },
    blurb: {
      es: "Elencos y solistas de nivel mundial, de la salsa caleña al ballet.",
      en: "World-class ensembles and soloists, from Cali-style salsa to ballet.",
    },
    specialties: [
      { value: "salsa_acrobatica", es: "Salsa acrobática / colombiana", en: "Acrobatic / Colombian salsa" },
      { value: "bailes_latinos", es: "Bailes latinos", en: "Latin dances" },
      { value: "tango_argentino", es: "Tango argentino", en: "Argentine tango" },
      { value: "milonga", es: "Milonga", en: "Milonga" },
      { value: "jazz_teatral", es: "Jazz teatral", en: "Theatre jazz" },
      { value: "flamenco", es: "Flamenco", en: "Flamenco" },
      { value: "street_dance", es: "Street dance", en: "Street dance" },
      { value: "hip_hop", es: "Hip hop", en: "Hip hop" },
      { value: "contemporaneo", es: "Contemporáneo", en: "Contemporary" },
      { value: "ballet", es: "Ballet", en: "Ballet" },
    ],
  },
  {
    value: "samba",
    es: "Samba, Garotas y Shows de Carnaval",
    en: "Samba, Garotas & Carnival Shows",
    short: { es: "Samba y Carnaval", en: "Samba & Carnival" },
    blurb: {
      es: "Plumas, percusión y color: el carnaval completo sobre el escenario.",
      en: "Feathers, drums and colour: the full carnival experience on stage.",
    },
    specialties: [
      { value: "samba", es: "Samba", en: "Samba" },
      { value: "garota", es: "Garota / Showgirl", en: "Garota / Showgirl" },
      { value: "show_carnaval", es: "Show de carnaval", en: "Carnival show" },
      { value: "batucada", es: "Batucada", en: "Batucada" },
    ],
  },
  {
    value: "musicians",
    es: "Músicos y Cantantes en Vivo",
    en: "Live Musicians & Singers",
    short: { es: "Músicos y Cantantes", en: "Musicians & Singers" },
    blurb: {
      es: "Voces e instrumentistas para shows, lounges y grandes orquestas.",
      en: "Voices and instrumentalists for shows, lounges and big bands.",
    },
    specialties: [
      { value: "cantante", es: "Cantante", en: "Singer" },
      { value: "violinista", es: "Violinista", en: "Violinist" },
      { value: "pianista", es: "Pianista", en: "Pianist" },
      { value: "percusionista", es: "Percusionista", en: "Percussionist" },
      { value: "saxofonista", es: "Saxofonista", en: "Saxophonist" },
    ],
  },
  {
    value: "acrobats",
    es: "Acróbatas y Circo",
    en: "Acrobats & Circus",
    short: { es: "Acróbatas y Circo", en: "Acrobats & Circus" },
    blurb: {
      es: "Actos aéreos y de piso que detienen la respiración del público.",
      en: "Aerial and floor acts that take the audience's breath away.",
    },
    specialties: [
      { value: "telas_aereas", es: "Telas aéreas", en: "Aerial silks" },
      { value: "pole_dance", es: "Pole dance", en: "Pole dance" },
      { value: "contorsionismo", es: "Contorsionismo", en: "Contortion" },
      { value: "actos_circo", es: "Actos de circo", en: "Circus acts" },
    ],
  },
  {
    value: "actors",
    es: "Actores y Artistas Integrales",
    en: "Actors & All-round Performers",
    short: { es: "Actores e Integrales", en: "Actors & All-rounders" },
    blurb: {
      es: "Intérpretes que cantan, bailan y actúan con la misma solvencia.",
      en: "Performers who sing, dance and act with equal command.",
    },
    specialties: [
      { value: "actor", es: "Actor / Actriz", en: "Actor / Actress" },
      { value: "teatro_musical", es: "Teatro musical", en: "Musical theatre" },
      { value: "artista_integral", es: "Artista integral", en: "Triple threat" },
      { value: "presentador", es: "Presentador / MC", en: "Host / MC" },
    ],
  },
  {
    value: "technicians",
    es: "Técnicos de Sonido, Iluminación y Producción Escénica",
    en: "Sound, Lighting & Stage Production Technicians",
    short: { es: "Técnicos y Producción", en: "Technicians & Production" },
    blurb: {
      es: "El equipo invisible que hace que cada función salga perfecta.",
      en: "The unseen crew that makes every performance run flawlessly.",
    },
    specialties: [
      { value: "sonido", es: "Sonido", en: "Sound" },
      { value: "iluminacion", es: "Iluminación", en: "Lighting" },
      { value: "produccion_escenica", es: "Producción escénica", en: "Stage production" },
      { value: "stage_manager", es: "Stage manager", en: "Stage manager" },
    ],
  },
];
