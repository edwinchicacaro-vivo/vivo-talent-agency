import { siteConfig } from "@/config/site";

export type SiteFieldKind = "text" | "textarea" | "image";

export type SiteField = {
  key: string;
  page: string;
  pageLabel: string;
  section: string;
  sectionLabel: string;
  label: string;
  kind: SiteFieldKind;
  es: string;
  en: string;
  image?: string;
  recommended?: string;
  maxEdge?: number;
  href?: string;
};

const YEARS = siteConfig.yearsOfExperience;

function text(
  key: string,
  page: string,
  pageLabel: string,
  section: string,
  sectionLabel: string,
  label: string,
  es: string,
  en: string,
  kind: SiteFieldKind = "text",
): SiteField {
  return { key, page, pageLabel, section, sectionLabel, label, kind, es, en };
}

function image(
  key: string,
  page: string,
  pageLabel: string,
  section: string,
  sectionLabel: string,
  label: string,
  src: string,
  es: string,
  en: string,
  recommended: string,
  maxEdge: number,
): SiteField {
  return { key, page, pageLabel, section, sectionLabel, label, kind: "image", es, en, image: src, recommended, maxEdge };
}

const HOME = "inicio";
const HOME_LABEL = "Inicio";
const POST = "postulate";
const POST_LABEL = "Postúlate como artista";
const CONTACT = "contacto";
const CONTACT_LABEL = "Contacto";

export const SITE_FIELDS: SiteField[] = [
  text("nav.about", HOME, HOME_LABEL, "menu", "Menú", "Quiénes somos", "Quiénes somos", "About us"),
  text("nav.talent", HOME, HOME_LABEL, "menu", "Menú", "Talento", "Talento", "Talent"),
  text("nav.productions", HOME, HOME_LABEL, "menu", "Menú", "Producciones", "Producciones", "Productions"),
  text("nav.apply", HOME, HOME_LABEL, "menu", "Menú", "Postúlate como artista", "Postúlate como artista", "Join the roster"),
  text("nav.contact", HOME, HOME_LABEL, "menu", "Menú", "Contacto", "Contacto", "Contact"),

  text("hero.title", HOME, HOME_LABEL, "hero", "Portada", "Título", "Talento para los grandes", "Talent for the world's"),
  text("hero.title_em", HOME, HOME_LABEL, "hero", "Portada", "Título en cursiva", "escenarios del mundo.", "greatest stages."),
  text(
    "hero.body",
    HOME,
    HOME_LABEL,
    "hero",
    "Portada",
    "Párrafo",
    `Más de ${YEARS} años conectando artistas y técnicos con cruceros, teatros, hoteles, festivales y parques temáticos internacionales.`,
    `Over ${YEARS} years connecting artists and technicians with international cruise lines, theatres, hotels, festivals and theme parks.`,
    "textarea",
  ),
  text("hero.cta_apply", HOME, HOME_LABEL, "hero", "Portada", "Botón postúlate", "Postúlate como artista", "Join the roster"),
  text("hero.cta_talent", HOME, HOME_LABEL, "hero", "Portada", "Botón solicita un talento", "Solicita un talento", "Request talent"),
  ...siteConfig.images.cover.map((slide, index) =>
    image(
      `hero.cover.${index + 1}`,
      HOME,
      HOME_LABEL,
      "hero",
      "Portada",
      `Foto de portada ${index + 1}`,
      slide.src,
      slide.es,
      slide.en,
      "1920 × 1280 px, horizontal",
      1920,
    ),
  ),

  text("about.title", HOME, HOME_LABEL, "about", "Quiénes somos", "Título", "Quiénes somos", "About us"),
  text(
    "about.p1",
    HOME,
    HOME_LABEL,
    "about",
    "Quiénes somos",
    "Primer párrafo",
    "Somos una de las agencias de talento líderes del entretenimiento en Cali, Colombia. Creemos que las artes escénicas transforman espacios, emocionan a las audiencias y crean una conexión emocional profunda entre el artista y el público. Nuestra vocación es llevar el talento, la energía, el color y la profundidad artística de Colombia, Latinoamérica y el mundo a producciones de alto nivel internacional.",
    "We are one of the leading talent agencies in entertainment in Cali, Colombia. We believe the performing arts transform spaces, move audiences and create a deep emotional connection between the artist and the public. Our calling is to bring the talent, energy, colour and artistic depth of Colombia, Latin America and the world to high-level international productions.",
    "textarea",
  ),
  text(
    "about.p2",
    HOME,
    HOME_LABEL,
    "about",
    "Quiénes somos",
    "Segundo párrafo",
    `Este liderazgo es fruto de más de ${YEARS} años de trayectoria artística. En estas dos décadas hemos formado a miles de artistas, hemos llevado nuestros espectáculos de gira por el mundo y hemos sido campeones en diversas competencias de danza, gracias a un gran equipo humano en las áreas artística, técnica, de vestuario y administrativa. Ese recorrido nos dejó nuestra mayor fortaleza: sabemos descubrir, preparar e impulsar el talento, y conocemos de primera mano lo que exige un escenario internacional.`,
    `This leadership is the fruit of over ${YEARS} years of artistic experience. Over these two decades we have trained thousands of artists, taken our shows on tour around the world and won championships in various dance competitions, thanks to a great human team across the artistic, technical, costume and administrative areas. That journey left us our greatest strength: we know how to discover, prepare and elevate talent, and we understand first-hand what an international stage demands.`,
    "textarea",
  ),
  text("about.values_eyebrow", HOME, HOME_LABEL, "about", "Quiénes somos", "Antetítulo de valores", "Lo que nos define", "What defines us"),
  text("about.value1.title", HOME, HOME_LABEL, "about", "Quiénes somos", "Valor 1, título", "Talento, disciplina y excelencia", "Talent, discipline and excellence"),
  text(
    "about.value1.text",
    HOME,
    HOME_LABEL,
    "about",
    "Quiénes somos",
    "Valor 1, texto",
    "son nuestros pilares, porque el brillo en el escenario nace del trabajo serio detrás del telón, y así preparamos talento capaz de conquistar cualquier escenario del mundo.",
    "are our pillars, because the brilliance on stage is born from serious work behind the curtain, and that is how we prepare talent able to conquer any stage in the world.",
    "textarea",
  ),
  text("about.value2.title", HOME, HOME_LABEL, "about", "Quiénes somos", "Valor 2, título", "Innovación con alma", "Innovation with soul"),
  text(
    "about.value2.text",
    HOME,
    HOME_LABEL,
    "about",
    "Quiénes somos",
    "Valor 2, texto",
    "propuestas vibrantes, llenas de color, movimiento y frescura, que tocan corazones y elevan el estándar del entretenimiento internacional.",
    "vibrant proposals full of colour, movement and freshness, that touch hearts and raise the standard of international entertainment.",
    "textarea",
  ),
  text("about.value3.title", HOME, HOME_LABEL, "about", "Quiénes somos", "Valor 3, título", "Cercanía real", "Genuine closeness"),
  text(
    "about.value3.text",
    HOME,
    HOME_LABEL,
    "about",
    "Quiénes somos",
    "Valor 3, texto",
    "rigor profesional con calidez humana, en relaciones honestas y confiables con cada cliente y cada artista.",
    "professional rigour with human warmth, in honest and trustworthy relationships with every client and every artist.",
    "textarea",
  ),

  text("talent.eyebrow", HOME, HOME_LABEL, "talent", "Talento", "Antetítulo", "Nuestro talento", "Our talent"),
  text("talent.title", HOME, HOME_LABEL, "talent", "Talento", "Título", "Artistas y técnicos para cada", "Performers and technicians for every"),
  text("talent.title_em", HOME, HOME_LABEL, "talent", "Talento", "Título en cursiva", "escenario", "stage"),
  text("talent.cat.dancers", HOME, HOME_LABEL, "talent", "Talento", "Categoría bailarines", "Bailarines", "Dancers"),
  text("talent.cat.musicians", HOME, HOME_LABEL, "talent", "Talento", "Categoría músicos", "Músicos y Cantantes", "Musicians & Singers"),
  text("talent.cat.acrobats", HOME, HOME_LABEL, "talent", "Talento", "Categoría acróbatas", "Acróbatas", "Acrobats"),
  text("talent.cat.technicians", HOME, HOME_LABEL, "talent", "Talento", "Categoría técnicos", "Técnicos", "Technicians"),
  image("talent.img.dancers", HOME, HOME_LABEL, "talent", "Talento", "Foto bailarines", siteConfig.images.categories.dancers, "Bailarines", "Dancers", "1100 × 1470 px, vertical", 1470),
  image("talent.img.musicians", HOME, HOME_LABEL, "talent", "Talento", "Foto músicos y cantantes", siteConfig.images.categories.musicians, "Músicos y cantantes", "Musicians and singers", "1100 × 1470 px, vertical", 1470),
  image("talent.img.acrobats", HOME, HOME_LABEL, "talent", "Talento", "Foto acróbatas", siteConfig.images.categories.acrobats, "Acróbatas", "Acrobats", "1100 × 1470 px, vertical", 1470),
  image("talent.img.technicians", HOME, HOME_LABEL, "talent", "Talento", "Foto técnicos", siteConfig.images.categories.technicians, "Técnicos de sonido y luces", "Sound and lighting technicians", "1100 × 1470 px, vertical", 1470),
  text(
    "talent.body",
    HOME,
    HOME_LABEL,
    "talent",
    "Talento",
    "Párrafo",
    "Seleccionamos, preparamos y representamos a cada artista según los estándares y las necesidades de nuestros clientes y aliados, y cuidamos cada detalle hasta su llegada al escenario. Así, nuestros clientes encuentran artistas confiables, y nuestros artistas, una agencia que los representa con respeto, transparencia y visión internacional.",
    "We select, prepare and represent every artist to the standards and needs of our clients and partners, and we care for every detail until they reach the stage. That way our clients find reliable artists, and our artists find an agency that represents them with respect, transparency and international vision.",
    "textarea",
  ),
  text("talent.cta", HOME, HOME_LABEL, "talent", "Talento", "Botón", "Solicita un talento", "Request talent"),

  text("prod.eyebrow", HOME, HOME_LABEL, "productions", "Creación y producción", "Antetítulo", "CREACIÓN Y PRODUCCIÓN", "CREATION AND PRODUCTION"),
  text("prod.title", HOME, HOME_LABEL, "productions", "Creación y producción", "Título", "Espectáculos creados", "Shows created"),
  text("prod.title_em", HOME, HOME_LABEL, "productions", "Creación y producción", "Título en cursiva", "a su medida", "just for you"),
  text(
    "prod.intro",
    HOME,
    HOME_LABEL,
    "productions",
    "Creación y producción",
    "Introducción",
    "Desde un solo artista hasta producciones completas de gran formato, creamos experiencias únicas e inolvidables para públicos exigentes de todo el mundo.",
    "From a single artist to complete large-scale productions, we create unique, unforgettable experiences for discerning audiences around the world.",
    "textarea",
  ),
  image(
    "prod.image",
    HOME,
    HOME_LABEL,
    "productions",
    "Creación y producción",
    "Foto de producción",
    siteConfig.images.production,
    "Artistas en escena con alas luminosas y luces teatrales",
    "Performers on stage with luminous wings and theatrical lighting",
    "1920 × 1280 px, horizontal",
    1920,
  ),
  text(
    "prod.body",
    HOME,
    HOME_LABEL,
    "productions",
    "Creación y producción",
    "Párrafo",
    "El talento de nuestros artistas, el brillo de nuestros vestuarios, las luces y la magia que toma vida en cada escenario nos permiten crear espectáculos que permanecen en la memoria del público. Gracias a nuestra dirección artística y a nuestro equipo creativo, convertimos las necesidades de cada cliente en una puesta en escena llena de color, alegría, pasión y elegancia, donde fusionamos músicos, cantantes, actores, acróbatas y bailarines.",
    "The talent of our artists, the sparkle of our costumes, the lights and the magic that comes alive on every stage allow us to create shows that stay in the audience's memory. With our artistic direction and creative team, we turn each client's needs into a staging full of colour, joy, passion and elegance, bringing together musicians, singers, actors, acrobats and dancers.",
    "textarea",
  ),
  text("prod.creates_title", HOME, HOME_LABEL, "productions", "Creación y producción", "Título de servicios", "Lo que creamos", "What we create"),
  text("prod.service1.title", HOME, HOME_LABEL, "productions", "Creación y producción", "Servicio 1, título", "Concepto y dirección artística", "Concept and artistic direction"),
  text("prod.service1.text", HOME, HOME_LABEL, "productions", "Creación y producción", "Servicio 1, texto", "diseñamos la idea del espectáculo y la guiamos de principio a fin.", "we design the show's concept and guide it from start to finish.", "textarea"),
  text("prod.service2.title", HOME, HOME_LABEL, "productions", "Creación y producción", "Servicio 2, título", "Coreografía y música", "Choreography and music"),
  text("prod.service2.text", HOME, HOME_LABEL, "productions", "Creación y producción", "Servicio 2, texto", "creamos coreografías y partituras originales para cada producción.", "we create original choreography and musical scores for every production.", "textarea"),
  text("prod.service3.title", HOME, HOME_LABEL, "productions", "Creación y producción", "Servicio 3, título", "Diseño y fabricación de vestuario", "Costume design and creation"),
  text("prod.service3.text", HOME, HOME_LABEL, "productions", "Creación y producción", "Servicio 3, texto", "vestuarios extravagantes y llenos de brillo, hechos a la medida de cada show.", "extravagant, dazzling costumes, tailor-made for each show.", "textarea"),
  text("prod.service4.title", HOME, HOME_LABEL, "productions", "Creación y producción", "Servicio 4, título", "Diseño de luces", "Lighting design"),
  text("prod.service4.text", HOME, HOME_LABEL, "productions", "Creación y producción", "Servicio 4, texto", "iluminación que transforma el escenario y potencia cada momento.", "lighting that transforms the stage and enhances every moment.", "textarea"),
  text("prod.service5.title", HOME, HOME_LABEL, "productions", "Creación y producción", "Servicio 5, título", "Elencos completos", "Complete casts"),
  text("prod.service5.text", HOME, HOME_LABEL, "productions", "Creación y producción", "Servicio 5, texto", "bailarines, cantantes, músicos, actores y acróbatas, en el formato que su evento requiera.", "dancers, singers, musicians, actors and acrobats, in the format your event requires.", "textarea"),
  text(
    "prod.closing",
    HOME,
    HOME_LABEL,
    "productions",
    "Creación y producción",
    "Cierre",
    "Diseñamos espectáculos a la medida de cada cliente, con la calidad y el profesionalismo que exige la industria internacional del entretenimiento.",
    "We design shows tailored to each client, with the quality and professionalism the international entertainment industry demands.",
    "textarea",
  ),
  text("prod.cta", HOME, HOME_LABEL, "productions", "Creación y producción", "Botón", "Solicitar una propuesta", "Request a proposal"),

  text("post.eyebrow", POST, POST_LABEL, "intro", "Presentación", "Antetítulo", "Portal de artistas", "Artist portal"),
  text("post.title", POST, POST_LABEL, "intro", "Presentación", "Título", "Postúlate a nuestro", "Apply to join our"),
  text("post.title_em", POST, POST_LABEL, "intro", "Presentación", "Título en cursiva", "elenco internacional.", "international roster."),
  text(
    "post.body",
    POST,
    POST_LABEL,
    "intro",
    "Presentación",
    "Párrafo",
    "Crea tu cuenta y completa tu ficha de artista: datos, experiencia, fotos y videos. Nuestro equipo la revisa para contratos en cruceros, teatros, hoteles, festivales y parques temáticos.",
    "Create your account and complete your artist profile: details, experience, photos and videos. Our team reviews it for contracts on cruise lines, theatres, hotels, festivals and theme parks.",
    "textarea",
  ),
  text("post.cta", POST, POST_LABEL, "intro", "Presentación", "Botón", "Crear perfil artístico", "Create artist profile"),
  image("post.photo.1", POST, POST_LABEL, "strip", "Franja de 6 fotos", "Foto 1", "/media/postulate-salsa-pareja.webp", "Pareja de salsa en un paso de baile", "Salsa couple in a dance pose", "900 × 1400 px, vertical", 1400),
  image("post.photo.2", POST, POST_LABEL, "strip", "Franja de 6 fotos", "Foto 2", "/media/postulate-tango-pareja.webp", "Pareja de tango en un giro", "Tango couple in a turn", "900 × 1400 px, vertical", 1400),
  image("post.photo.3", POST, POST_LABEL, "strip", "Franja de 6 fotos", "Foto 3", "/media/postulate-show-plumas.webp", "Artista de show con tocado de plumas", "Show performer wearing a feather headdress", "900 × 1400 px, vertical", 1400),
  image("post.photo.4", POST, POST_LABEL, "strip", "Franja de 6 fotos", "Foto 4", "/media/postulate-danza-contemporanea.webp", "Bailarina de danza contemporánea", "Contemporary dancer", "900 × 1400 px, vertical", 1400),
  image("post.photo.5", POST, POST_LABEL, "strip", "Franja de 6 fotos", "Foto 5", "/media/postulate-presentador.webp", "Presentador con micrófono en escena", "Host with a microphone on stage", "900 × 1400 px, vertical", 1400),
  image("post.photo.6", POST, POST_LABEL, "strip", "Franja de 6 fotos", "Foto 6", "/media/postulate-personaje-sombrero.webp", "Artista caracterizado con sombrero y chaqueta de lentejuelas", "Character performer in a hat and sequined jacket", "900 × 1400 px, vertical", 1400),
  text("post.guide_eyebrow", POST, POST_LABEL, "guide", "Guía de audición", "Antetítulo", "Guía rápida de audición", "Quick audition guide"),
  text("post.guide_title", POST, POST_LABEL, "guide", "Guía de audición", "Título", "Cómo preparar tu audición y perfil", "How to prepare your audition and profile"),
  text("post.tip1.title", POST, POST_LABEL, "guide", "Guía de audición", "Consejo 1, título", "Graba clips claros", "Record clear clips"),
  text("post.tip1.text", POST, POST_LABEL, "guide", "Guía de audición", "Consejo 1, texto", "Buena luz, cámara estable, cuerpo completo y sin filtros ni ediciones que oculten tu trabajo. Sonido limpio si cantas o tocas.", "Good light, a steady camera, full body in frame and no filters or edits that hide your work. Clean sound if you sing or play.", "textarea"),
  text("post.tip2.title", POST, POST_LABEL, "guide", "Guía de audición", "Consejo 2, título", "Súbelos a la nube", "Upload them online"),
  text("post.tip2.text", POST, POST_LABEL, "guide", "Guía de audición", "Consejo 2, texto", "Publica tus videos en YouTube, Vimeo o Google Drive y revisa que cualquiera con el enlace pueda verlos.", "Post your videos on YouTube, Vimeo or Google Drive and check that anyone with the link can watch them.", "textarea"),
  text("post.tip3.title", POST, POST_LABEL, "guide", "Guía de audición", "Consejo 3, título", "Pega los enlaces en tu ficha", "Paste the links in your profile"),
  text("post.tip3.text", POST, POST_LABEL, "guide", "Guía de audición", "Consejo 3, texto", "En tu perfil encontrarás un espacio para tus videos, fotos, CV y documentos.", "In your profile you will find a space for your videos, photos, CV and documents.", "textarea"),
  text("post.tip4.title", POST, POST_LABEL, "guide", "Guía de audición", "Consejo 4, título", "Un reel por especialidad", "One reel per specialty"),
  text("post.tip4.text", POST, POST_LABEL, "guide", "Guía de audición", "Consejo 4, texto", "Empieza con tu mejor momento, de 1 a 3 minutos. Si dominas varias disciplinas, muestra cada una por separado.", "Open with your strongest moment, 1 to 3 minutes. If you master several disciplines, show each one separately.", "textarea"),
  text("post.ref_eyebrow", POST, POST_LABEL, "guide", "Guía de audición", "Antetítulo de videos", "Coreografías de referencia", "Reference choreographies"),
  text(
    "post.ref_empty",
    POST,
    POST_LABEL,
    "guide",
    "Guía de audición",
    "Texto si aún no hay videos",
    "Muy pronto publicaremos aquí videos con coreografías de referencia para que prepares tu audición.",
    "We will soon publish reference choreography videos here to help you prepare your audition.",
    "textarea",
  ),
  text("post.form_eyebrow", POST, POST_LABEL, "form", "Registro", "Antetítulo", "Tu ficha de artista", "Your artist profile"),
  text("post.form_title", POST, POST_LABEL, "form", "Registro", "Título", "Crea tu cuenta y completa tu perfil", "Create your account and complete your profile"),
  text(
    "post.form_body",
    POST,
    POST_LABEL,
    "form",
    "Registro",
    "Párrafo",
    "El registro abre tu ficha de casting. Allí podrás guardar tus datos, subir fotos, pegar enlaces de video y adjuntar tu CV.",
    "Registration opens your casting profile. There you can save your details, upload photos, paste video links and attach your CV.",
    "textarea",
  ),
  text("post.form_cta", POST, POST_LABEL, "form", "Registro", "Botón postúlate", "Postúlate como artista", "Join the roster"),
  text("post.form_login", POST, POST_LABEL, "form", "Registro", "Botón ya tengo cuenta", "Ya tengo cuenta", "I already have an account"),

  text("contact.tagline", CONTACT, CONTACT_LABEL, "footer", "Pie de página", "Frase", "Talento para los grandes escenarios del mundo.", "Talent for the world's great stages.", "textarea"),
  text(
    "contact.years",
    CONTACT,
    CONTACT_LABEL,
    "footer",
    "Pie de página",
    "Trayectoria",
    `Más de ${YEARS} años de trayectoria como ${siteConfig.legacyName}.`,
    `Over ${YEARS} years of experience as ${siteConfig.legacyName}.`,
    "textarea",
  ),
  text("contact.heading", CONTACT, CONTACT_LABEL, "footer", "Pie de página", "Título de contacto", "Contacto", "Contact"),
  text("contact.city", CONTACT, CONTACT_LABEL, "footer", "Pie de página", "Ciudad Colombia", siteConfig.contact.cityLine, "Santiago de Cali, Colombia"),
  text("contact.city_panama", CONTACT, CONTACT_LABEL, "footer", "Pie de página", "Ciudad Panamá", "Panamá City, Panamá", "Panama City, Panama"),
  text("contact.phone1.label", CONTACT, CONTACT_LABEL, "footer", "Pie de página", "Teléfono 1, etiqueta", siteConfig.contact.phones[0].labelEs, siteConfig.contact.phones[0].labelEn),
  text("contact.phone1.display", CONTACT, CONTACT_LABEL, "footer", "Pie de página", "Teléfono 1, número", siteConfig.contact.phones[0].display, siteConfig.contact.phones[0].display),
  text("contact.phone2.label", CONTACT, CONTACT_LABEL, "footer", "Pie de página", "Teléfono 2, etiqueta", siteConfig.contact.phones[1].labelEs, siteConfig.contact.phones[1].labelEn),
  text("contact.phone2.display", CONTACT, CONTACT_LABEL, "footer", "Pie de página", "Teléfono 2, número", siteConfig.contact.phones[1].display, siteConfig.contact.phones[1].display),
  text("contact.email1", CONTACT, CONTACT_LABEL, "footer", "Pie de página", "Correo 1", siteConfig.contact.emails[0], siteConfig.contact.emails[0]),
  text("contact.email2", CONTACT, CONTACT_LABEL, "footer", "Pie de página", "Correo 2", siteConfig.contact.emails[1], siteConfig.contact.emails[1]),
  text("contact.follow", CONTACT, CONTACT_LABEL, "footer", "Pie de página", "Título de redes", "Síguenos", "Follow us"),
  text("contact.instagram", CONTACT, CONTACT_LABEL, "footer", "Pie de página", "Instagram", siteConfig.socials[0].handle, siteConfig.socials[0].handle),
  text("contact.team", CONTACT, CONTACT_LABEL, "footer", "Pie de página", "Enlace acceso equipo", "Acceso equipo", "Team login"),
  text("contact.apply", CONTACT, CONTACT_LABEL, "footer", "Pie de página", "Enlace postúlate", "Postúlate como artista", "Join the roster"),
];

export const SITE_FIELD_MAP = new Map(SITE_FIELDS.map((field) => [field.key, field]));

export const SITE_PAGES = [
  { id: HOME, label: HOME_LABEL, href: "/" },
  { id: POST, label: POST_LABEL, href: "/postulate" },
  { id: CONTACT, label: CONTACT_LABEL, href: "/#contacto" },
] as const;

export type GalleryFocus = "original" | "arriba" | "centro" | "abajo";

export type GalleryPhoto = {
  id: string;
  src: string;
  es: string;
  en: string;
  position: string;
  mobilePosition?: string;
  width: number;
  height: number;
  focus: GalleryFocus;
  mobileOffsetY?: string;
};

export type SiteGallery = {
  key: string;
  page: string;
  section: string;
  sectionLabel: string;
  label: string;
  recommended: string;
  maxEdge: number;
  photos: GalleryPhoto[];
};

export const FOCUS_POSITION: Record<Exclude<GalleryFocus, "original">, string> = {
  arriba: "50% 18%",
  centro: "50% 50%",
  abajo: "50% 82%",
};

function galleryPhoto(
  id: string,
  src: string,
  es: string,
  en: string,
  position: string,
  width: number,
  height: number,
  mobilePosition?: string,
  mobileOffsetY?: string,
): GalleryPhoto {
  return { id, src, es, en, position, mobilePosition, width, height, focus: "original", mobileOffsetY };
}

const TALENT_GALLERIES: { key: string; label: string; category: "dancers" | "musicians" | "acrobats" }[] = [
  { key: "talent.gallery.dancers", label: "Galería de bailarines", category: "dancers" },
  { key: "talent.gallery.musicians", label: "Galería de músicos y cantantes", category: "musicians" },
  { key: "talent.gallery.acrobats", label: "Galería de acróbatas", category: "acrobats" },
];

export const SITE_GALLERIES: SiteGallery[] = [
  {
    key: "hero.covers",
    page: HOME,
    section: "hero",
    sectionLabel: "Portada",
    label: "Fotos de portada",
    recommended: "1920 × 1280 px, horizontal",
    maxEdge: 1920,
    photos: siteConfig.images.cover.map((slide, index) =>
      galleryPhoto(
        `cover-${index + 1}`,
        slide.src,
        slide.es,
        slide.en,
        slide.position,
        slide.width,
        slide.height,
        "mobilePosition" in slide ? slide.mobilePosition : undefined,
        "mobileOffsetY" in slide ? slide.mobileOffsetY : undefined,
      ),
    ),
  },
  ...TALENT_GALLERIES.map((gallery) => {
    const detail = siteConfig.images.talentDetails[gallery.category];
    const collage = "collage" in detail ? detail.collage ?? [] : [];
    return {
      key: gallery.key,
      page: HOME,
      section: "talent",
      sectionLabel: "Talento",
      label: gallery.label,
      recommended: "1600 × 1200 px",
      maxEdge: 1920,
      photos: collage.map((photo, index) =>
        galleryPhoto(
          `${gallery.category}-${index + 1}`,
          photo.src,
          photo.es,
          photo.en,
          photo.position,
          photo.width,
          photo.height,
          photo.mobilePosition,
        ),
      ),
    };
  }),
];

export const SITE_GALLERY_MAP = new Map(SITE_GALLERIES.map((gallery) => [gallery.key, gallery]));

export function parseGallery(raw: string | null | undefined, fallback: GalleryPhoto[]): GalleryPhoto[] {
  if (!raw?.trim()) return fallback;
  try {
    const parsed = JSON.parse(raw) as GalleryPhoto[];
    if (!Array.isArray(parsed) || parsed.length === 0) return fallback;
    return parsed
      .filter((photo) => photo && typeof photo.src === "string" && photo.src)
      .map((photo, index) => ({
        id: photo.id || `photo-${index + 1}`,
        src: photo.src,
        es: photo.es || "",
        en: photo.en || "",
        position: photo.focus && photo.focus !== "original" ? FOCUS_POSITION[photo.focus] : photo.position || "50% 50%",
        mobilePosition: photo.mobilePosition,
        width: photo.width || 1600,
        height: photo.height || 1200,
        focus: photo.focus || "original",
        mobileOffsetY: photo.mobileOffsetY,
      }));
  } catch {
    return fallback;
  }
}

export function phoneLinks(display: string) {
  const digits = display.replace(/\D/g, "");
  return {
    href: digits ? `tel:+${digits}` : "#",
    whatsappUrl: digits ? `https://wa.me/${digits}` : "#",
  };
}
