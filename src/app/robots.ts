import type { MetadataRoute } from "next";

const base = process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: ["/web"], disallow: ["/panel", "/departamentos", "/inspecciones", "/tareas", "/calendario", "/propietario", "/propietarios", "/mensajes", "/m"] },
    sitemap: `${base}/sitemap.xml`,
  };
}
