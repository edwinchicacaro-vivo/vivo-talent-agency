/**
 * EDITABLE SITE CONFIGURATION — Vivo Talent Agency
 *
 * Contact details, social networks, photographs and the productions catalogue.
 */
export const siteConfig = {
  name: "Vivo Talent Agency",
  legacyName: "Vivo Entretenimiento",
  yearsOfExperience: 20,
  productionsCount: 20,

  contact: {
    addressLine: "San Fernando, Calle 5 B5 # 36-94",
    cityLine: "Santiago de Cali, Colombia",
    phones: [
      { label: "+57 316 4807835", href: "tel:+573164807835" },
      { label: "602 5570618", href: "tel:+576025570618" },
    ],
    whatsappUrl: "https://wa.me/message/HCGSFEFR57BXD1",
    email: "info@vivoentretenimiento.co",
    talentRequestsEmail: "paola.araque@vivoentretenimiento.co",
  },

  socials: [
    { name: "Instagram", handle: "@vivoentretenimiento", url: "https://www.instagram.com/vivoentretenimiento" },
    { name: "Facebook", handle: "/vivoentretenimiento", url: "https://www.facebook.com/vivoentretenimiento" },
    { name: "YouTube", handle: "@vivo_entretenimiento", url: "https://www.youtube.com/@vivo_entretenimiento" },
    { name: "Vimeo", handle: "/vivoentretenimiento", url: "https://vimeo.com/vivoentretenimiento" },
    { name: "LinkedIn", handle: "/company/vivo-entretenimiento", url: "https://www.linkedin.com/company/vivo-entretenimiento/" },
  ],

  images: {
    cover: [
      { src: "/media/vivo-dance-duo.jpeg", width: 1200, height: 1600, position: "center 18%", mobilePosition: "0% 18%", fit: "cover" as const, es: "Pareja de artistas con vestuario blanco", en: "Artist duo in white costumes" },
      { src: "/media/vivo-aerial-hoop.jpg", width: 1920, height: 1277, position: "55% center", mobilePosition: "40% center", fit: "cover" as const, es: "Artista en aro aéreo de Las Vegas Cabaret", en: "Aerial hoop performer in Las Vegas Cabaret" },
      { src: "/media/vivo-stage-violet.jpg", width: 1920, height: 1280, position: "65% center", mobilePosition: "35% center", mobileOffsetY: "-15%", fit: "cover" as const, es: "Bailarinas con alas bajo luces violetas", en: "Dancers with wings under violet lights" },
      { src: "/media/vivo-brass-trio.webp", width: 1536, height: 1024, position: "65% center", mobilePosition: "78% center", mobileOffsetY: "-15%", fit: "cover" as const, es: "Trío de músicos de metales en escena", en: "Brass trio performing on stage" },
      { src: "/media/vivo-garotas.jpg", width: 1017, height: 1125, position: "center 18%", fit: "cover" as const, es: "Bailarina de Garotas con plumas verdes y naranjas", en: "Garotas dancer with green and orange feathers" },
      { src: "/media/vivo-ribbon-dancer.webp", width: 1920, height: 1280, position: "70% 40%", mobilePosition: "66% 30%", fit: "cover" as const, es: "Bailarina con vestido rojo y cinta roja en un escenario oscuro", en: "Dancer in a red dress with a red ribbon on a dark stage" },
      { src: "/media/vivo-salsa-cast.jpg", width: 1920, height: 1280, position: "60% center", fit: "cover" as const, es: "Elenco de Un Amor Hecho Salsa", en: "Cast of Un Amor Hecho Salsa" },
      { src: "/media/vivo-salsa-solo.jpg", width: 1920, height: 1280, position: "72% center", fit: "cover" as const, es: "Bailarina de Un Amor Hecho Salsa", en: "Dancer in Un Amor Hecho Salsa" },
      { src: "/media/vivo-cristal.jpg", width: 1280, height: 1920, position: "center 42%", mobilePosition: "center 30%", fit: "cover" as const, es: "Artista de Cristal con maquillaje y tocado de cristales", en: "Cristal performer with crystal makeup and headdress" },
    ],
    production: "/media/vivo-production-stage.jpg",
    categories: {
      dancers: "/media/talent-dancers.jpg",
      samba: "/media/vivo-samba.jpg",
      musicians: "/media/talent-singers.jpg",
      acrobats: "/media/acrobats-circus-33.jpg",
      actors: "/media/vivo-actors.jpg",
      technicians: "/media/vivo-technicians.jpg",
    },
    talentDetails: {
      dancers: {
        src: "/media/talent-dancers-contemporary.jpg", width: 930, height: 854, fit: "cover" as const, position: "center",
        collage: [
          { src: "/media/talent-dancers-contemporary.jpg", width: 930, height: 854, position: "54% 46%", mobilePosition: "54% 44%", es: "Bailarina contemporánea con tela azul", en: "Contemporary dancer with blue fabric" },
          { src: "/media/talent-dance-garota-blanca.webp", width: 442, height: 589, position: "50% 40%", mobilePosition: "50% 38%", es: "Garota con tocado y plumas blancas", en: "Garota performer with a white feathered headdress" },
          { src: "/media/talent-dance-lift.webp", width: 1440, height: 1920, position: "50% 48%", mobilePosition: "50% 50%", es: "Pareja de bailarines en una elevación", en: "Dance duo performing a lift" },
          { src: "/media/talent-dance-duo.jpg", width: 1080, height: 1439, position: "50% 42%", mobilePosition: "50% 40%", es: "Pareja de bailarines bajo luces rojas", en: "Dance duo under red stage lights" },
          { src: "/media/talent-dance-contemporary-floor.jpg", width: 999, height: 850, position: "50% 48%", mobilePosition: "50% 50%", es: "Bailarina contemporánea sobre el suelo", en: "Contemporary dancer on the floor" },
          { src: "/media/talent-dance-cristal-jump.jpg", width: 1920, height: 1280, position: "50% 36%", mobilePosition: "50% 34%", es: "Artista de Cristal en un salto", en: "Cristal performer jumping" },
          { src: "/media/talent-dance-tango.webp", width: 1920, height: 1280, position: "72% 50%", mobilePosition: "70% 48%", es: "Parejas de tango en una elevación sobre un escenario oscuro", en: "Tango couples in a lift on a dark stage" },
          { src: "/media/talent-dance-salsa-solo.jpg", width: 1920, height: 1280, position: "50% 36%", mobilePosition: "50% 34%", es: "Bailarina de salsa con tocado dorado", en: "Salsa dancer with golden headdress" },
          { src: "/media/talent-dance-salsa-couple.jpg", width: 1920, height: 1280, position: "42% 36%", mobilePosition: "40% 34%", es: "Pareja de Un Amor Hecho Salsa", en: "Un Amor Hecho Salsa dance couple" },
          { src: "/media/talent-dance-abanicos.webp", width: 1600, height: 1064, position: "50% 46%", mobilePosition: "48% 44%", es: "Bailarines con abanicos iluminados en azul y violeta", en: "Dancers with illuminated blue and violet fans" },
          { src: "/media/talent-dance-tango-rojo.webp", width: 1600, height: 1064, position: "64% 42%", mobilePosition: "62% 40%", es: "Pareja de tango con traje negro y vestido rojo de encaje", en: "Tango couple in a black suit and red lace dress" },
          { src: "/media/talent-dance-trio-cabaret.webp", width: 1600, height: 1067, position: "50% 40%", mobilePosition: "50% 38%", es: "Trío de bailarines con chaquetas de lentejuelas rojas y plumas amarillas", en: "Dance trio in red sequin jackets and yellow feathers" },
        ],
      },
      samba: { src: "/media/vivo-samba.jpg", width: 1104, height: 1472, fit: "cover" as const, position: "center" },
      musicians: {
        src: "/media/musicians-strings.webp", width: 1166, height: 1349, fit: "cover" as const, position: "center",
        collage: [
          { src: "/media/musicians-fame-46.jpg", width: 1920, height: 1280, position: "72% 40%", mobilePosition: "70% 38%", es: "Cantante de Vivo Fame bajo luces azules", en: "Vivo Fame singer under blue lights" },
          { src: "/media/musicians-femme-46.jpg", width: 1920, height: 1277, position: "50% 38%", mobilePosition: "50% 36%", es: "Artista de Vivo Femme con alas doradas", en: "Vivo Femme performer with golden wings" },
          { src: "/media/musicians-fame-35.jpg", width: 1920, height: 1280, position: "58% 34%", mobilePosition: "56% 32%", es: "Cantante de Vivo Fame con vestuario plateado", en: "Vivo Fame singer in a silver costume" },
          { src: "/media/musicians-strings.webp", width: 1166, height: 1349, position: "50% 42%", mobilePosition: "50% 40%", es: "Cuarteto de cuerdas bajo estrellas", en: "String quartet under stars" },
          { src: "/media/musicians-fame-72.jpg", width: 1920, height: 1280, position: "48% 28%", mobilePosition: "46% 26%", es: "Cantante de Vivo Fame con tocado", en: "Vivo Fame singer wearing a headdress" },
          { src: "/media/musicians-fame-102.jpg", width: 1920, height: 1280, position: "50% 40%", mobilePosition: "50% 38%", es: "Elenco de cantantes de Vivo Fame", en: "Vivo Fame vocal ensemble" },
          { src: "/media/musicians-fame-108.jpg", width: 1920, height: 1280, position: "42% 38%", mobilePosition: "40% 36%", es: "Cantantes de Vivo Fame en dúo", en: "Vivo Fame singers performing a duet" },
          { src: "/media/musicians-femme-32.jpg", width: 1920, height: 1277, position: "54% 42%", mobilePosition: "52% 40%", es: "Artistas de Vivo Femme en escena", en: "Vivo Femme performers on stage" },
          { src: "/media/musicians-femme-45.jpg", width: 1280, height: 1920, position: "50% 46%", mobilePosition: "50% 44%", es: "Artista de Vivo Femme con plumas rosas", en: "Vivo Femme performer with pink feathers" },
          { src: "/media/musicians-vivo-band.jpg", width: 1920, height: 1277, position: "70% 34%", mobilePosition: "68% 32%", es: "Cantante de Vivo Band en escena", en: "Vivo Band singer on stage" },
          { src: "/media/musicians-vivo-band-18.jpg", width: 1920, height: 1277, position: "68% 32%", mobilePosition: "66% 30%", es: "Cantante de Vivo Band con chaqueta de colores", en: "Vivo Band singer in a colourful jacket" },
        ],
      },
      acrobats: {
        src: "/media/talent-aerial-silks.webp", width: 1024, height: 1535, fit: "cover" as const, position: "center",
        collage: [
          { src: "/media/talent-aerial-silks.webp", width: 1024, height: 1535, position: "50% 48%", mobilePosition: "50% 46%", es: "Pareja de acróbatas en telas rojas", en: "Acrobat duo on red silks" },
          { src: "/media/acrobats-hoop-horizontal.jpg", width: 1280, height: 854, position: "32% 44%", mobilePosition: "30% 42%", es: "Acróbata extendida en aro aéreo", en: "Acrobat extended across an aerial hoop" },
          { src: "/media/acrobats-circus-32.jpg", width: 1920, height: 1277, position: "50% 46%", mobilePosition: "50% 44%", es: "Acróbata en aro bajo luces rojas", en: "Hoop acrobat under red lights" },
          { src: "/media/acrobats-hoop-vertical.jpg", width: 854, height: 1280, position: "50% 50%", mobilePosition: "50% 48%", es: "Acróbata suspendida boca abajo en aro", en: "Acrobat hanging upside down in a hoop" },
          { src: "/media/acrobats-circus-16.jpg", width: 1920, height: 1277, position: "50% 48%", mobilePosition: "50% 46%", es: "Acrobacia en rueda bajo luces azules", en: "Wheel acrobatics under blue lights" },
          { src: "/media/acrobats-red-silks.jpg", width: 1280, height: 854, position: "64% 42%", mobilePosition: "62% 40%", es: "Acróbata en telas rojas sobre el escenario", en: "Red silks acrobat on stage" },
        ],
      },
      actors: { src: "/media/vivo-actors.jpg", width: 1104, height: 1472, fit: "cover" as const, position: "center" },
      technicians: { src: "/media/vivo-technicians.jpg", width: 1104, height: 1472, fit: "cover" as const, position: "48% 46%", mobilePosition: "46% 44%" },
    },
  },

  casts: ["Salsa Viva", "Tango Vivo"],

  productions: [
    "Un Amor Hecho Salsa",
    "Fiesta Latina",
    "Las Vegas Show",
    "Colombia Tierra Querida",
    "Libertango",
    "Salsa VS Tango",
    "Circus Colors",
    "Ipanema",
    "Carnaval de Barranquilla",
  ],

  referenceVideos: [] as { title: string; url: string }[],
};

export type CategoryImageKey = keyof typeof siteConfig.images.categories;
