import type { MetadataRoute } from "next";
import { inmobiliariaActual, listarParaSitemap, origenActual } from "@/datos/publico";
import { rutaFicha } from "@/dominio/slug";

/** RF-061: catálogo y fichas visibles de la inmobiliaria del dominio. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [origen, id] = await Promise.all([origenActual(), inmobiliariaActual()]);
  const fichas = await listarParaSitemap(id);
  return [
    { url: `${origen}/`, changeFrequency: "daily", priority: 1 },
    { url: `${origen}/?operacion=venta`, changeFrequency: "daily", priority: 0.9 },
    ...fichas.map((f) => ({
      url: `${origen}${rutaFicha(f.codigo!, f.slug!)}`,
      lastModified: f.publicada_en ?? undefined,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ];
}
