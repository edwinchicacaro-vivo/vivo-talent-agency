import { legalConfig } from "@/config/legal";

export type LegalSection = {
  title: { es: string; en: string };
  paragraphs: { es: string; en: string }[];
};

const responsibleEs = `${legalConfig.LEGAL_NAME}, NIT ${legalConfig.NIT}, con domicilio en ${legalConfig.ADDRESS}, teléfono ${legalConfig.PHONE}, correo de protección de datos ${legalConfig.DATA_EMAIL}.`;
const responsibleEn = `${legalConfig.LEGAL_NAME}, tax ID (NIT) ${legalConfig.NIT}, located at ${legalConfig.ADDRESS}, phone ${legalConfig.PHONE}, data-protection email ${legalConfig.DATA_EMAIL}.`;

export const privacySections: LegalSection[] = [
  {
    title: { es: "1. Responsable del tratamiento", en: "1. Data controller" },
    paragraphs: [
      {
        es: `El responsable del tratamiento de los datos personales es ${responsibleEs} En adelante, “Vivo” o “el Responsable”.`,
        en: `The controller of personal data is ${responsibleEn} Hereinafter, “Vivo” or “the Controller”.`,
      },
      {
        es: "Esta política se adopta en cumplimiento de la Ley 1581 de 2012, el Decreto 1377 de 2013 y las normas colombianas de habeas data.",
        en: "This policy is adopted under Colombian Law 1581 of 2012, Decree 1377 of 2013 and related habeas data rules.",
      },
    ],
  },
  {
    title: { es: "2. Datos que tratamos", en: "2. Data we process" },
    paragraphs: [
      {
        es: "Tratamos datos de identificación y contacto (nombres, documento, correo, teléfono, ciudad, país), datos artísticos y profesionales (categoría, especialidades, experiencia, videos, redes), y datos necesarios para contratos, visas, logística y pagos.",
        en: "We process identification and contact data (names, ID, email, phone, city, country), artistic and professional data (category, specialties, experience, videos, social networks), and data needed for contracts, visas, logistics and payments.",
      },
      {
        es: "También podemos tratar datos sensibles: documentos de identidad, exámenes médicos, medidas y características físicas, fotografías y, de forma opcional, etnia o tono de piel. Entregar datos sensibles es facultativo. Nadie está obligado a autorizar su tratamiento ni a suministrarlos, aunque algunos procesos de casting, visado o contratación internacional pueden no avanzar sin ellos.",
        en: "We may also process sensitive data: identity documents, medical exams, physical measurements and traits, photographs and, optionally, ethnicity or skin tone. Providing sensitive data is optional. Nobody is required to authorize their processing or to supply them, although some casting, visa or international hiring processes may not proceed without them.",
      },
    ],
  },
  {
    title: { es: "3. Finalidades", en: "3. Purposes" },
    paragraphs: [
      {
        es: "Los datos se usan para representar talento artístico; crear y administrar la ficha del artista; compartir perfiles con clientes y producciones en Colombia y en el exterior, lo que implica transferencia y transmisión internacional de datos; preparar contratos; gestionar visas, viajes y logística; tramitar pagos; y enviar comunicaciones sobre convocatorias, procesos y la relación con la agencia.",
        en: "Data are used to represent artistic talent; create and manage the artist profile; share profiles with clients and productions in Colombia and abroad, which involves international transfer and transmission of data; prepare contracts; handle visas, travel and logistics; process payments; and send communications about calls, processes and the relationship with the agency.",
      },
    ],
  },
  {
    title: { es: "4. Menores de edad", en: "4. Minors" },
    paragraphs: [
      {
        es: "Si un artista es menor de 18 años, el registro y el tratamiento de sus datos requieren autorización previa, expresa e informada de su padre, madre o representante legal. El menor será escuchado y se tendrá en cuenta su opinión. Sin esa autorización no se continúa el proceso.",
        en: "If an artist is under 18, registration and processing of their data require prior, express and informed authorization from a parent or legal guardian. The minor will be heard and their opinion taken into account. Without that authorization the process does not continue.",
      },
    ],
  },
  {
    title: { es: "5. Derechos del titular", en: "5. Rights of the data subject" },
    paragraphs: [
      {
        es: "Como titular puedes conocer, actualizar, rectificar y suprimir tus datos, y revocar la autorización, en los casos previstos en la ley. También puedes presentar quejas ante la Superintendencia de Industria y Comercio después de haber agotado la consulta o el reclamo ante el Responsable.",
        en: "As the data subject you may know, update, rectify and delete your data, and revoke authorization, in the cases provided by law. You may also file complaints with the Superintendence of Industry and Commerce after exhausting the inquiry or claim with the Controller.",
      },
    ],
  },
  {
    title: { es: "6. Procedimiento y plazos", en: "6. Procedure and response times" },
    paragraphs: [
      {
        es: `Para ejercer tus derechos escribe a ${legalConfig.DATA_EMAIL} o comunícate al ${legalConfig.PHONE}, indicando tu nombre, documento, correo y la solicitud. Las consultas se atienden en un máximo de diez (10) días hábiles. Si no es posible responder en ese plazo, se informarán los motivos y la fecha de respuesta, que no superará cinco (5) días hábiles adicionales.`,
        en: `To exercise your rights write to ${legalConfig.DATA_EMAIL} or call ${legalConfig.PHONE}, stating your name, ID, email and request. Inquiries are answered within ten (10) business days. If that is not possible, the reasons and the response date will be given, which will not exceed five (5) additional business days.`,
      },
      {
        es: "Los reclamos se atienden en un máximo de quince (15) días hábiles. Si no es posible responder en ese plazo, se informarán los motivos y la fecha de respuesta, que no superará ocho (8) días hábiles adicionales.",
        en: "Claims are answered within fifteen (15) business days. If that is not possible, the reasons and the response date will be given, which will not exceed eight (8) additional business days.",
      },
    ],
  },
  {
    title: { es: "7. Conservación y seguridad", en: "7. Retention and security" },
    paragraphs: [
      {
        es: "Conservamos los datos mientras exista la relación con el artista o el deber legal de guardarlos, y después durante los plazos necesarios para atender responsabilidades contractuales o legales. Aplicamos medidas técnicas y administrativas razonables: acceso restringido, almacenamiento privado de fotos y documentos, y transmisión cifrada.",
        en: "We keep data while the relationship with the artist or a legal duty to retain them exists, and afterwards for as long as needed to meet contractual or legal responsibilities. We apply reasonable technical and administrative measures: restricted access, private storage of photos and documents, and encrypted transmission.",
      },
    ],
  },
  {
    title: { es: "8. Vigencia", en: "8. Effective date" },
    paragraphs: [
      {
        es: `Esta política rige a partir del ${legalConfig.EFFECTIVE_DATE}. Versión ${legalConfig.POLICY_VERSION}. Cualquier cambio sustancial se publicará en esta misma página.`,
        en: `This policy is effective from ${legalConfig.EFFECTIVE_DATE}. Version ${legalConfig.POLICY_VERSION}. Any substantial change will be published on this same page.`,
      },
    ],
  },
];

export const termsSections: LegalSection[] = [
  {
    title: { es: "1. Aceptación", en: "1. Acceptance" },
    paragraphs: [
      {
        es: `Estos términos regulan el uso del sitio y del portal de artistas de ${legalConfig.LEGAL_NAME}, NIT ${legalConfig.NIT}, domicilio ${legalConfig.ADDRESS}, teléfono ${legalConfig.PHONE}, correo ${legalConfig.DATA_EMAIL}. Al crear una cuenta o usar el portal aceptas estos términos y la Política de Tratamiento de Datos Personales.`,
        en: `These terms govern use of the site and artist portal of ${legalConfig.LEGAL_NAME}, tax ID (NIT) ${legalConfig.NIT}, address ${legalConfig.ADDRESS}, phone ${legalConfig.PHONE}, email ${legalConfig.DATA_EMAIL}. By creating an account or using the portal you accept these terms and the Personal Data Processing Policy.`,
      },
    ],
  },
  {
    title: { es: "2. Cuentas de artistas", en: "2. Artist accounts" },
    paragraphs: [
      {
        es: "Debes entregar información veraz y mantenerla actualizada. Eres responsable de la confidencialidad de tu contraseña. El equipo de Vivo puede revisar, pedir correcciones o archivar una ficha cuando no cumpla los requisitos de una convocatoria.",
        en: "You must provide truthful information and keep it up to date. You are responsible for keeping your password confidential. The Vivo team may review, request corrections or archive a profile when it does not meet a call’s requirements.",
      },
    ],
  },
  {
    title: { es: "3. Representación y uso del material", en: "3. Representation and use of materials" },
    paragraphs: [
      {
        es: "Al postularte autorizas a Vivo a usar tu ficha, fotos, videos y datos de contacto para presentarte ante clientes y producciones en Colombia y en el exterior, y para gestionar contratos, visas, logística, pagos y comunicaciones relacionadas. Esa autorización se detalla en la política de datos.",
        en: "By applying you authorize Vivo to use your profile, photos, videos and contact data to present you to clients and productions in Colombia and abroad, and to handle related contracts, visas, logistics, payments and communications. That authorization is detailed in the data policy.",
      },
    ],
  },
  {
    title: { es: "4. Menores de edad", en: "4. Minors" },
    paragraphs: [
      {
        es: "Si el artista es menor de 18 años, el padre, la madre o el representante legal debe autorizar el registro, el tratamiento de datos y el uso del material artístico.",
        en: "If the artist is under 18, a parent or legal guardian must authorize registration, data processing and use of the artistic materials.",
      },
    ],
  },
  {
    title: { es: "5. Uso permitido", en: "5. Permitted use" },
    paragraphs: [
      {
        es: "No está permitido suplantar a otra persona, subir material ilícito o de terceros sin autorización, ni intentar acceder a cuentas, archivos o paneles ajenos. Vivo puede suspender cuentas que incumplan estos términos.",
        en: "You may not impersonate another person, upload unlawful material or third-party material without authorization, or attempt to access other people’s accounts, files or panels. Vivo may suspend accounts that breach these terms.",
      },
    ],
  },
  {
    title: { es: "6. Limitación", en: "6. Limitation" },
    paragraphs: [
      {
        es: "El registro no garantiza contratación. Las convocatorias dependen de cada cliente o producción. El sitio se ofrece según disponibilidad; procuramos continuidad, pero puede haber interrupciones de mantenimiento.",
        en: "Registration does not guarantee hiring. Calls depend on each client or production. The site is offered as available; we aim for continuity, but maintenance interruptions may occur.",
      },
    ],
  },
  {
    title: { es: "7. Vigencia", en: "7. Effective date" },
    paragraphs: [
      {
        es: `Estos términos rigen a partir del ${legalConfig.EFFECTIVE_DATE}. Versión ${legalConfig.POLICY_VERSION}.`,
        en: `These terms are effective from ${legalConfig.EFFECTIVE_DATE}. Version ${legalConfig.POLICY_VERSION}.`,
      },
    ],
  },
];
