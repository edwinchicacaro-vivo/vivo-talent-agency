import { legalConfig } from "@/config/legal";

export type LegalSection = {
  title: { es: string; en: string };
  paragraphs: { es: string; en: string }[];
};

export const privacySections: LegalSection[] = [
  {
    title: { es: "1. Responsable del tratamiento", en: "1. Data controller" },
    paragraphs: [
      {
        es: `El responsable del tratamiento de los datos personales es ${legalConfig.NAME}, con sede en ${legalConfig.LOCATION} y operaciones y talento en ${legalConfig.OPERATIONS}. Teléfono ${legalConfig.PHONE}. Correo para ejercer derechos y consultas de datos: ${legalConfig.DATA_EMAIL}. En adelante, “Vivo” o “el Responsable”.`,
        en: `The controller of personal data is ${legalConfig.NAME}, based in Panama City, Panama, with operations and talent in Cali, Colombia. Phone ${legalConfig.PHONE}. Email for data-rights requests: ${legalConfig.DATA_EMAIL}. Hereinafter, “Vivo” or “the Controller”.`,
      },
      {
        es: "Esta política se adopta principalmente conforme a la Ley 81 de 26 de marzo de 2019 de Protección de Datos Personales de la República de Panamá y su reglamento, el Decreto Ejecutivo 285 de 28 de mayo de 2021. Para los titulares que se encuentren en Colombia, Vivo también respeta los derechos previstos en la Ley 1581 de 2012 y el Decreto 1377 de 2013.",
        en: "This policy is adopted primarily under Panama’s Law 81 of 26 March 2019 on Personal Data Protection and its regulation, Executive Decree 285 of 28 May 2021. For data subjects in Colombia, Vivo also respects the rights under Law 1581 of 2012 and Decree 1377 of 2013.",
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
        es: "También podemos tratar datos sensibles, es decir, aquellos que se refieren a la esfera íntima del titular y cuyo uso indebido puede generar discriminación o un riesgo grave. En este portal eso incluye documentos de identidad e imágenes de esos documentos, exámenes médicos, medidas y características físicas, fotografías y, de forma opcional, etnia o tono de piel. Entregar datos sensibles es facultativo. Nadie está obligado a autorizar su tratamiento ni a suministrarlos, aunque algunos procesos de casting, visado o contratación internacional pueden no avanzar sin ellos. El consentimiento para datos sensibles de salud, cuando se soliciten, será previo, expreso e informado.",
        en: "We may also process sensitive data: information about the data subject’s intimate sphere whose misuse could cause discrimination or serious risk. On this portal that includes identity documents and images of those documents, medical exams, physical measurements and traits, photographs and, optionally, ethnicity or skin tone. Providing sensitive data is optional. Nobody is required to authorize their processing or to supply them, although some casting, visa or international hiring processes may not proceed without them. Consent for sensitive health data, when requested, will be prior, express and informed.",
      },
    ],
  },
  {
    title: { es: "3. Consentimiento y finalidades", en: "3. Consent and purposes" },
    paragraphs: [
      {
        es: "El tratamiento se basa en el consentimiento previo, informado e inequívoco del titular, o en otra causa lícita prevista en la ley, como la ejecución de un contrato. El consentimiento puede revocarse, sin efecto retroactivo.",
        en: "Processing is based on the data subject’s prior, informed and unequivocal consent, or on another lawful ground such as performance of a contract. Consent may be withdrawn, without retroactive effect.",
      },
      {
        es: "Los datos se usan para representar talento artístico; crear y administrar la ficha del artista; compartir perfiles con clientes y producciones en Panamá, Colombia y otros países, lo que implica transferencia internacional de datos; preparar contratos; gestionar visas, viajes y logística; tramitar pagos; y enviar comunicaciones sobre convocatorias, procesos y la relación con la agencia.",
        en: "Data are used to represent artistic talent; create and manage the artist profile; share profiles with clients and productions in Panama, Colombia and other countries, which involves international transfer of data; prepare contracts; handle visas, travel and logistics; process payments; and send communications about calls, processes and the relationship with the agency.",
      },
    ],
  },
  {
    title: { es: "4. Transferencias internacionales", en: "4. International transfers" },
    paragraphs: [
      {
        es: "Los perfiles y documentos pueden transferirse o transmitirse fuera de Panamá, incluso a Colombia y a países donde se realicen producciones o contrataciones. Esas transferencias se hacen con el consentimiento del titular o cuando sean necesarias para un contrato, y con medidas de protección iguales o superiores a las exigidas por la Ley 81 de 2019. Los datos sensibles solo se transfieren con autorización explícita del titular, salvo las excepciones legales.",
        en: "Profiles and documents may be transferred or transmitted outside Panama, including to Colombia and to countries where productions or hiring take place. Those transfers are made with the data subject’s consent or when necessary for a contract, and with protection standards equal to or higher than those required by Law 81 of 2019. Sensitive data are transferred only with the data subject’s explicit authorization, except where the law provides otherwise.",
      },
    ],
  },
  {
    title: { es: "5. Menores de edad", en: "5. Minors" },
    paragraphs: [
      {
        es: "Si un artista es menor de 18 años, el registro y el tratamiento de sus datos requieren autorización previa, expresa e informada de su padre, madre, acudiente, tutor o representante legal. Los derechos de ese menor se ejercen por medio de esa persona. Sin esa autorización no se continúa el proceso.",
        en: "If an artist is under 18, registration and processing of their data require prior, express and informed authorization from a parent, guardian or legal representative. That person’s rights are exercised through that representative. Without that authorization the process does not continue.",
      },
    ],
  },
  {
    title: { es: "6. Derechos ARCO y portabilidad", en: "6. ARCO rights and portability" },
    paragraphs: [
      {
        es: "Como titular puedes ejercer, de forma gratuita, los derechos irrenunciables de acceso, rectificación, cancelación y oposición, y el derecho de portabilidad, en los términos de la Ley 81 de 2019 y el Decreto Ejecutivo 285 de 2021. El acceso permite conocer tus datos, su origen y la finalidad del tratamiento. La rectificación permite corregir datos incorrectos, incompletos, desfasados o inexactos. La cancelación permite pedir la eliminación cuando corresponda. La oposición permite negarte a un tratamiento determinado y revocar el consentimiento. La portabilidad permite obtener una copia estructurada de los datos que entregaste, cuando el tratamiento se base en tu consentimiento o en un contrato.",
        en: "As the data subject you may exercise, free of charge, the non-waivable rights of access, rectification, cancellation and objection, and the right to portability, under Law 81 of 2019 and Executive Decree 285 of 2021. Access lets you know your data, their origin and the purpose of processing. Rectification lets you correct data that are incorrect, incomplete, outdated or inaccurate. Cancellation lets you request deletion where it applies. Objection lets you refuse a particular processing and withdraw consent. Portability lets you obtain a structured copy of the data you provided, when processing is based on consent or a contract.",
      },
      {
        es: "Si el titular se encuentra en Colombia, también puede conocer, actualizar, rectificar y suprimir sus datos, y revocar la autorización, conforme a la Ley 1581 de 2012. Si Vivo no responde dentro de los plazos aplicables, el titular puede acudir a la Autoridad Nacional de Transparencia y Acceso a la Información de Panamá (ANTAI) o, cuando corresponda, a la Superintendencia de Industria y Comercio de Colombia.",
        en: "If the data subject is in Colombia, they may also know, update, rectify and delete their data, and withdraw authorization, under Law 1581 of 2012. If Vivo does not respond within the applicable time limits, the data subject may turn to Panama’s National Authority for Transparency and Access to Information (ANTAI) or, where applicable, to Colombia’s Superintendence of Industry and Commerce.",
      },
    ],
  },
  {
    title: { es: "7. Procedimiento y plazos", en: "7. Procedure and response times" },
    paragraphs: [
      {
        es: `Para ejercer tus derechos escribe a ${legalConfig.DATA_EMAIL} o comunícate al ${legalConfig.PHONE}, indicando tu nombre, documento, correo y el derecho que deseas ejercer. Debes acreditar tu identidad. Cada derecho se ejerce por separado.`,
        en: `To exercise your rights write to ${legalConfig.DATA_EMAIL} or call ${legalConfig.PHONE}, stating your name, ID, email and the right you wish to exercise. You must prove your identity. Each right is exercised separately.`,
      },
      {
        es: "Conforme a la Ley 81 de 2019 y a los criterios de la ANTAI: el acceso se atiende en un máximo de diez (10) días hábiles; la rectificación, en un máximo de cinco (5) días hábiles; la cancelación y la portabilidad, en un máximo de diez (10) días hábiles; y la oposición tiene efecto inmediato, de modo que Vivo cesará el tratamiento desde la solicitud, salvo motivos legítimos imperiosos o la formulación, el ejercicio o la defensa de reclamaciones.",
        en: "Under Law 81 of 2019 and ANTAI guidance: access is answered within ten (10) business days; rectification within five (5) business days; cancellation and portability within ten (10) business days; and objection takes immediate effect, so Vivo will stop the processing from the request, unless there are compelling legitimate grounds or the establishment, exercise or defence of legal claims.",
      },
      {
        es: "Para titulares en Colombia, las consultas de la Ley 1581 de 2012 se atienden en un máximo de diez (10) días hábiles y los reclamos en un máximo de quince (15) días hábiles, con las prórrogas que esa ley permite.",
        en: "For data subjects in Colombia, inquiries under Law 1581 of 2012 are answered within ten (10) business days and claims within fifteen (15) business days, with the extensions that law allows.",
      },
    ],
  },
  {
    title: { es: "8. Conservación y seguridad", en: "8. Retention and security" },
    paragraphs: [
      {
        es: "Conservamos los datos mientras exista la relación con el artista o el deber legal de guardarlos, y después durante los plazos necesarios para atender responsabilidades contractuales o legales. Aplicamos medidas técnicas y administrativas razonables: acceso restringido, almacenamiento privado de fotos y documentos, y transmisión cifrada.",
        en: "We keep data while the relationship with the artist or a legal duty to retain them exists, and afterwards for as long as needed to meet contractual or legal responsibilities. We apply reasonable technical and administrative measures: restricted access, private storage of photos and documents, and encrypted transmission.",
      },
    ],
  },
  {
    title: { es: "9. Vigencia", en: "9. Effective date" },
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
        es: `Estos términos regulan el uso del sitio y del portal de artistas de ${legalConfig.NAME}, con sede en ${legalConfig.LOCATION} y operaciones en ${legalConfig.OPERATIONS}. Teléfono ${legalConfig.PHONE}. Correo ${legalConfig.DATA_EMAIL}. Al crear una cuenta o usar el portal aceptas estos términos y la Política de Tratamiento de Datos Personales.`,
        en: `These terms govern use of the site and artist portal of ${legalConfig.NAME}, based in Panama City, Panama, with operations in Cali, Colombia. Phone ${legalConfig.PHONE}. Email ${legalConfig.DATA_EMAIL}. By creating an account or using the portal you accept these terms and the Personal Data Processing Policy.`,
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
        es: "Al postularte autorizas a Vivo a usar tu ficha, fotos, videos y datos de contacto para presentarte ante clientes y producciones en Panamá, Colombia y otros países, y para gestionar contratos, visas, logística, pagos y comunicaciones relacionadas. Esa autorización se detalla en la política de datos.",
        en: "By applying you authorize Vivo to use your profile, photos, videos and contact data to present you to clients and productions in Panama, Colombia and other countries, and to handle related contracts, visas, logistics, payments and communications. That authorization is detailed in the data policy.",
      },
    ],
  },
  {
    title: { es: "4. Menores de edad", en: "4. Minors" },
    paragraphs: [
      {
        es: "Si el artista es menor de 18 años, el padre, la madre, el acudiente, el tutor o el representante legal debe autorizar el registro, el tratamiento de datos y el uso del material artístico.",
        en: "If the artist is under 18, a parent, guardian or legal representative must authorize registration, data processing and use of the artistic materials.",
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
