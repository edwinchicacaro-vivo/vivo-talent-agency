import type { MetadataRoute } from "next";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://vivo-talent-agency.vercel.app";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/postulate", "/register", "/privacidad", "/terminos"],
      disallow: [
        "/admin",
        "/equipo",
        "/perfil",
        "/acceso",
        "/login",
        "/recuperar-contrasena",
        "/restablecer-contrasena",
      ],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
