export type ArtistTeamMember = {
  id: string;
  name: string;
  initials: string;
  role: { es: string; en: string };
  line: { es: string; en: string };
  email: string;
  /** Optional photo path. Leave empty to show initials. */
  photo?: string | null;
  /** When true, the card always shows initials, even if a photo is set. */
  initialsOnly?: boolean;
};

/** Artist-portal team. Edit names, roles, lines, emails, and optional photos here. */
export const ARTIST_TEAM: ArtistTeamMember[] = [
  {
    id: "paola-araque",
    name: "Paola Araque",
    initials: "PA",
    role: {
      es: "Managing Director & Talent Partnerships",
      en: "Managing Director & Talent Partnerships",
    },
    line: {
      es: "Lidera la agencia y las alianzas con productoras y clientes internacionales.",
      en: "Leads the agency and partnerships with international producers and clients.",
    },
    email: "paola.araque@vivoentretenimiento.co",
    photo: null,
  },
  {
    id: "lorena-giraldo",
    name: "Lorena Giraldo",
    initials: "LG",
    role: { es: "Contabilidad y pagos", en: "Accounting & Payments" },
    line: {
      es: "Te acompaña con pagos, transferencias bancarias y temas contables.",
      en: "Helps you with payments, bank transfers and accounting matters.",
    },
    email: "lorena.giraldo@vivoentretenimiento.co",
    photo: null,
  },
  {
    id: "diego-gomez",
    name: "Diego Gómez",
    initials: "DG",
    role: { es: "Documentación, visas y logística", en: "Documentation, Visas & Logistics" },
    line: {
      es: "Gestiona tu documentación de embarque, visas y la logística de viaje.",
      en: "Handles your boarding documents, visas and travel logistics.",
    },
    email: "diego.gomez@vivoentretenimiento.co",
    photo: null,
  },
  {
    id: "sophie-laurent",
    name: "Sophie Laurent",
    initials: "SL",
    role: { es: "Audiciones y casting", en: "Auditions & Casting" },
    line: {
      es: "Coordina audiciones, convocatorias y la revisión de perfiles.",
      en: "Coordinates auditions, casting calls and profile reviews.",
    },
    email: "audiciones@vivoentretenimiento.co",
    photo: null,
    initialsOnly: true,
  },
];
