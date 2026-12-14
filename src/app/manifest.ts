import type { MetadataRoute } from "next";
import { inmobiliariaActual, obtenerInmobiliaria } from "@/datos/publico";

/** RF-060 / CA-07.1: manifest por inmobiliaria (nombre, color e íconos con su marca). */
export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const inm = await obtenerInmobiliaria(await inmobiliariaActual());
  const color = inm.color_primario ?? "#1f4e79";
  return {
    name: inm.nombre,
    short_name: inm.nombre.slice(0, 12),
    description: `Propiedades de ${inm.nombre}`,
    lang: "es-CL",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: color,
    icons: [
      { src: "/icono/192", sizes: "192x192", type: "image/png" },
      { src: "/icono/512", sizes: "512x512", type: "image/png" },
      { src: "/icono/512", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
