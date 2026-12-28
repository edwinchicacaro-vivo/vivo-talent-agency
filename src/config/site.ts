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
      { src: "/media/vivo-cristal.jpg", width: 1280, height: 1920, position: "center 32%", fit: "cover" as const, es: "Artista de Cristal con maquillaje y tocado de cristales", en: "Cristal performer with crystal makeup and headdress" },
      { src: "/media/vivo-cristal-closeup.jpg", width: 1280, height: 1920, position: "center 58%", mobilePosition: "center 30%", fit: "cover" as const, es: "Primer plano de artista de Cristal con tocado plateado", en: "Close-up of Cristal performer with silver headdress" },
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
          { src: "/media/talent-dancers-contemporary.jpg", width: 930, height: 854, position: "center", es: "Bailarina contemporánea con tela azul", en: "Contemporary dancer with blue fabric" },
          { src: "/media/talent-dance-garotas.jpg", width: 1155, height: 769, position: "center top", crop: { left: 200 / 1155, width: 540 / 1155 }, es: "Artista de Garotas con vestuario blanco", en: "Garotas performer in white costume" },
          { src: "/media/talent-dance-lift.webp", width: 768, height: 1024, position: "center", es: "Pareja de bailarines en una elevación", en: "Dance duo performing a lift" },
          { src: "/media/talent-dance-duo.jpg", width: 768, height: 1024, position: "center", es: "Pareja de bailarines bajo luces rojas", en: "Dance duo under red stage lights" },
          { src: "/media/talent-dance-contemporary-floor.jpg", width: 999, height: 850, position: "center", fit: "contain" as const, es: "Bailarina contemporánea sobre el suelo", en: "Contemporary dancer on the floor" },
          { src: "/media/talent-dance-cristal-jump.jpg", width: 1920, height: 1280, position: "center", fit: "contain" as const, es: "Artista de Cristal en un salto", en: "Cristal performer jumping" },
          { src: "/media/talent-dance-vegas-ribbon.jpg", width: 1920, height: 1280, position: "center", fit: "contain" as const, es: "Bailarina de Las Vegas con cinta roja", en: "Las Vegas dancer with red ribbon" },
          { src: "/media/talent-dance-salsa-solo.jpg", width: 1920, height: 1280, position: "center", fit: "contain" as const, es: "Bailarina de salsa con tocado dorado", en: "Salsa dancer with golden headdress" },
          { src: "/media/talent-dance-salsa-couple.jpg", width: 1920, height: 1280, position: "38% center", es: "Pareja de Un Amor Hecho Salsa", en: "Un Amor Hecho Salsa dance couple" },
        ],
      },
      samba: { src: "/media/vivo-samba.jpg", width: 1104, height: 1472, fit: "cover" as const, position: "center" },
      musicians: {
        src: "/media/musicians-strings.webp", width: 1166, height: 1349, fit: "contain" as const, position: "center",
        collage: [
          { src: "/media/musicians-fame-46.jpg", width: 1920, height: 1280, position: "center", fit: "contain" as const, es: "Cantante de Vivo Fame bajo luces azules", en: "Vivo Fame singer under blue lights" },
          { src: "/media/musicians-femme-46.jpg", width: 1920, height: 1277, position: "center", fit: "contain" as const, es: "Artista de Vivo Femme con alas doradas", en: "Vivo Femme performer with golden wings" },
          { src: "/media/musicians-fame-35.jpg", width: 1920, height: 1280, position: "center", fit: "contain" as const, es: "Cantante de Vivo Fame con vestuario plateado", en: "Vivo Fame singer in a silver costume" },
          { src: "/media/musicians-strings.webp", width: 1166, height: 1349, position: "center", fit: "contain" as const, es: "Cuarteto de cuerdas bajo estrellas", en: "String quartet under stars" },
          { src: "/media/musicians-fame-72.jpg", width: 1920, height: 1280, position: "center", fit: "contain" as const, es: "Cantante de Vivo Fame con tocado", en: "Vivo Fame singer wearing a headdress" },
          { src: "/media/musicians-fame-102.jpg", width: 1920, height: 1280, position: "center", fit: "contain" as const, es: "Elenco de cantantes de Vivo Fame", en: "Vivo Fame vocal ensemble" },
          { src: "/media/musicians-fame-108.jpg", width: 1920, height: 1280, position: "center", fit: "contain" as const, es: "Cantantes de Vivo Fame en dúo", en: "Vivo Fame singers performing a duet" },
          { src: "/media/musicians-femme-32.jpg", width: 1920, height: 1277, position: "center", fit: "contain" as const, es: "Artistas de Vivo Femme en escena", en: "Vivo Femme performers on stage" },
          { src: "/media/musicians-femme-45.jpg", width: 1280, height: 1920, position: "center", fit: "contain" as const, es: "Artista de Vivo Femme con plumas rosas", en: "Vivo Femme performer with pink feathers" },
          { src: "/media/musicians-vivo-band.jpg", width: 1920, height: 1277, position: "center", fit: "contain" as const, es: "Cantante de Vivo Band en escena", en: "Vivo Band singer on stage" },
          { src: "/media/musicians-vivo-band-18.jpg", width: 1920, height: 1277, position: "center", fit: "contain" as const, es: "Cantante de Vivo Band con chaqueta de colores", en: "Vivo Band singer in a colourful jacket" },
        ],
      },
      acrobats: {
        src: "/media/talent-aerial-silks.webp", width: 1024, height: 1535, fit: "contain" as const, position: "center",
        collage: [
          { src: "/media/talent-aerial-silks.webp", width: 1024, height: 1535, fit: "contain" as const, position: "center", es: "Pareja de acróbatas en telas rojas", en: "Acrobat duo on red silks" },
          { src: "/media/acrobats-hoop-horizontal.jpg", width: 1280, height: 854, fit: "contain" as const, position: "center", es: "Acróbata extendida en aro aéreo", en: "Acrobat extended across an aerial hoop" },
          { src: "/media/acrobats-circus-32.jpg", width: 1920, height: 1277, fit: "contain" as const, position: "center", es: "Acróbata en aro bajo luces rojas", en: "Hoop acrobat under red lights" },
          { src: "/media/acrobats-hoop-vertical.jpg", width: 854, height: 1280, fit: "contain" as const, position: "center", es: "Acróbata suspendida boca abajo en aro", en: "Acrobat hanging upside down in a hoop" },
          { src: "/media/acrobats-circus-16.jpg", width: 1920, height: 1277, fit: "contain" as const, position: "center", es: "Acrobacia en rueda bajo luces azules", en: "Wheel acrobatics under blue lights" },
          { src: "/media/acrobats-red-silks.jpg", width: 1280, height: 854, fit: "contain" as const, position: "center", es: "Acróbata en telas rojas sobre el escenario", en: "Red silks acrobat on stage" },
        ],
      },
      actors: { src: "/media/vivo-actors.jpg", width: 1104, height: 1472, fit: "cover" as const, position: "center" },
      technicians: { src: "/media/vivo-technicians.jpg", width: 1104, height: 1472, fit: "cover" as const, position: "center" },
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
