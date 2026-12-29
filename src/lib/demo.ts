import type {
  AdminNote,
  ArtistDocument,
  ArtistProfile,
  Contract,
  Offer,
  OfferInterest,
} from "@/lib/types";

/** Local screenshot/dev data only. Never enable this in Vercel. */
export function isDemoMode() {
  return process.env.NEXT_PUBLIC_DEMO === "1";
}

const PHOTO_A = "/media/talent-dancers.jpg";
const PHOTO_B = "/media/talent-singers.jpg";
const PHOTO_C = "/media/vivo-actors.jpg";
const PHOTO_D = "/media/acrobats-circus-33.jpg";

export const DEMO_ARTISTS: ArtistProfile[] = [
  {
    id: "demo-artist-1",
    user_id: "demo-user-1",
    email: "lucia.mora@example.com",
    status: "en_contrato",
    full_name: "Lucía Mora",
    first_name: "Lucía",
    last_name: "Mora",
    artistic_name: "Lucía Mora",
    phone_whatsapp: "+573001112233",
    phone: "+573001112233",
    whatsapp: "+573001112233",
    availability_notes: "Disponible desde marzo, excepto Semana Santa.",
    nationality: "Colombiana",
    birth_date: "1996-04-18",
    gender: "femenino",
    document_type: "cedula_ciudadania",
    document_number: "1144001122",
    main_category: "bailarines",
    years_experience: 8,
    address_city: "Cali",
    address_country: "Colombia",
    availability_date: "2027-03-01",
    hair_color: "Castaño",
    eye_color: "Café",
    height_cm: 168,
    weight_kg: 56,
    shirt_size: "S",
    pants_size: "6",
    shoe_size: "38 EU / 7.5 US",
    dance_styles: ["Salsa", "Jazz", "Contemporáneo", "Afro"],
    singing_styles: ["Mezzosoprano", "Musical"],
    instruments: [],
    circus_skills: [],
    other_skills: ["Actuación"],
    language_levels: [
      { language: "Español", level: "nativo" },
      { language: "Inglés", level: "avanzado" },
    ],
    experience: [{ company: "Festival Mundial de Salsa", role: "Bailarina solista", place: "Cali", year: "2024" }],
    education: [{ institution: "Bellas Artes", study: "Danza contemporánea", year: "2018" }],
    awards: [{ name: "Mejor pareja juvenil", year: "2019" }],
    instagram: "@luciamora",
    tiktok: "@luciamora",
    youtube: "",
    facebook: "",
    website: "",
    photos: [PHOTO_A, "/media/talent-dance-salsa-solo.jpg"],
    videos: ["https://www.youtube.com/watch?v=dQw4w9WgXcQ"],
    cv_url: "demo/cv-lucia.pdf",
    bio: "Bailarina de salsa y jazz teatral.",
  },
  {
    id: "demo-artist-2",
    user_id: "demo-user-2",
    email: "marco.silva@example.com",
    status: "en_revision",
    full_name: "Marco Silva",
    first_name: "Marco",
    last_name: "Silva",
    music_genres: ["Jazz"],
    artistic_name: "Marco Silva",
    phone_whatsapp: "+55 21 98888 0000",
    phone: "+55 21 98888 0000",
    whatsapp: "+55 21 98888 0000",
    nationality: "Brasileña",
    instruments: ["Guitarra", "Bajo"],
    language_levels: [{ language: "Portugués", level: "nativo" }],
    main_category: "musicos",
    years_experience: 12,
    address_city: "Rio de Janeiro",
    address_country: "Brasil",
    photos: [PHOTO_B],
    videos: ["https://vimeo.com/123456"],
    cv_url: null,
  },
  {
    id: "demo-artist-3",
    user_id: "demo-user-3",
    email: "ana.ruiz@example.com",
    status: "aprobado",
    full_name: "Ana Ruiz",
    first_name: "Ana",
    last_name: "Ruiz",
    artistic_name: "Ana Ruiz",
    phone_whatsapp: "+34 600 123 456",
    nationality: "Española",
    main_category: "otro",
    years_experience: 6,
    address_city: "Madrid",
    address_country: "España",
    photos: [PHOTO_C],
    videos: [],
    cv_url: null,
  },
  {
    id: "demo-artist-4",
    user_id: "demo-user-4",
    email: "kenji.sato@example.com",
    status: "nuevo",
    full_name: "Kenji Sato",
    first_name: "Kenji",
    last_name: "Sato",
    artistic_name: "Kenji Sato",
    phone_whatsapp: "+81 90 0000 1111",
    phone: "+81 90 0000 1111",
    whatsapp: "+81 90 0000 1111",
    nationality: "Japonesa",
    circus_skills: ["Aéreos", "Telas"],
    language_levels: [{ language: "Japonés", level: "nativo" }, { language: "Inglés", level: "intermedio" }],
    main_category: "acrobatas",
    years_experience: 10,
    address_city: "Tokio",
    address_country: "Japón",
    photos: [PHOTO_D],
    videos: [],
    cv_url: null,
  },
];

export const DEMO_DOCUMENTS: ArtistDocument[] = [
  {
    id: "demo-doc-1",
    artist_id: "demo-artist-1",
    document_type: "cedula",
    file_name: "cedula-lucia.pdf",
    file_url: "demo/cedula-lucia.pdf",
    file_size: 248320,
    uploaded_at: "2026-11-02T10:00:00Z",
  },
  {
    id: "demo-doc-reverso",
    artist_id: "demo-artist-1",
    document_type: "cedula_reverso",
    file_name: "cedula-reverso-lucia.pdf",
    file_url: "demo/cedula-reverso-lucia.pdf",
    file_size: 198000,
    uploaded_at: "2026-11-02T10:02:00Z",
  },
  {
    id: "demo-doc-2",
    artist_id: "demo-artist-1",
    document_type: "pasaporte",
    file_name: "pasaporte-lucia.pdf",
    file_url: "demo/pasaporte-lucia.pdf",
    file_size: 512000,
    uploaded_at: "2026-11-02T10:05:00Z",
  },
];

export const DEMO_NOTES: AdminNote[] = [
  {
    id: "demo-note-1",
    artist_id: "demo-artist-1",
    author_id: "demo-admin",
    body: "Disponible para crucero a partir de marzo. Buen nivel de inglés.",
    created_at: "2026-12-10T15:00:00Z",
  },
];

function isoDate(offsetDays: number) {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return date.toISOString().slice(0, 10);
}

export const DEMO_CONTRACTS: Contract[] = [
  {
    id: "demo-contract-1",
    artist_id: "demo-artist-1",
    contract_type: "Crucero — elenco de baile",
    start_date: isoDate(-80),
    end_date: isoDate(18),
    place: "Caribe — MSC",
    notes: "Renovar pasaporte antes del embarque.",
    alert_days: 30,
  },
  {
    id: "demo-contract-2",
    artist_id: "demo-artist-2",
    contract_type: "Hotel — lounge",
    start_date: isoDate(-200),
    end_date: isoDate(-5),
    place: "Cancún",
    notes: "Contrato vencido, pendiente de cierre.",
    alert_days: 30,
  },
  {
    id: "demo-contract-3",
    artist_id: "demo-artist-3",
    contract_type: "Temporada teatral",
    start_date: isoDate(-10),
    end_date: isoDate(120),
    place: "Madrid",
    notes: null,
    alert_days: 45,
  },
];

export const DEMO_OFFERS: Offer[] = [
  {
    id: "demo-offer-1",
    title: "Audición elenco de crucero 2027",
    description: "Buscamos bailarines y cantantes para temporada de primavera en el Caribe.",
    event_date: isoDate(40),
    place: "Cali / remoto",
    deadline: isoDate(20),
    image_url: "/media/vivo-salsa-cast.jpg",
    category_filter: null,
    created_by: "demo-admin",
    created_at: "2026-12-20T12:00:00Z",
  },
  {
    id: "demo-offer-2",
    title: "Convocatoria acróbatas — parque temático",
    description: "Actos aéreos para temporada de verano.",
    event_date: isoDate(60),
    place: "Orlando",
    deadline: isoDate(25),
    image_url: "/media/talent-aerial-silks.webp",
    category_filter: "acrobatas",
    contract_start_date: isoDate(70),
    contract_end_date: isoDate(160),
    salary: "USD 2.000/mes",
    created_by: "demo-admin",
    created_at: "2026-12-22T12:00:00Z",
  },
];

export const DEMO_INTERESTS: OfferInterest[] = [
  {
    id: "demo-interest-1",
    offer_id: "demo-offer-1",
    artist_id: "demo-artist-1",
    created_at: "2026-12-21T09:00:00Z",
  },
];

export const DEMO_ARTIST_SESSION = DEMO_ARTISTS[0];
