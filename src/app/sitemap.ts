import type { MetadataRoute } from "next";
import { generarSemilla } from "@/lib/semilla";

const base = process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000";

// Solo la web pública se indexa; el sistema interno queda fuera.
export default function sitemap(): MetadataRoute.Sitemap {
  const { departamentos } = generarSemilla();
  return [
    { url: `${base}/web`, changeFrequency: "daily", priority: 1 },
    ...departamentos.map((d) => ({ url: `${base}/web/${d.id}`, changeFrequency: "weekly" as const, priority: 0.8 })),
  ];
}
