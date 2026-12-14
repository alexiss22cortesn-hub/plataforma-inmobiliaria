import type { MetadataRoute } from "next";
import { origenActual } from "@/datos/publico";

/** RF-061: el panel y las rutas internas no se indexan. */
export default async function robots(): Promise<MetadataRoute.Robots> {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api"] },
    sitemap: `${await origenActual()}/sitemap.xml`,
  };
}
