// Esquemas Zod compartidos por formularios y Server Actions (CA-11.1, CA-06.1, CA-16.1).
// Los valores vienen de FormData: "" significa vacío y los números llegan como texto.
import { z } from "zod";
import { idYouTube } from "./video";

const vacioAIndefinido = (v: unknown) => (typeof v === "string" && v.trim() === "" ? undefined : v);
const opcional = <T extends z.ZodType>(s: T) => z.preprocess(vacioAIndefinido, s.optional());
const entero = (min = 0) => z.coerce.number().int().min(min);
const casilla = z.preprocess((v) => v === true || v === "on" || v === "true", z.boolean());

export const esquemaPropiedad = z.object({
  operacion: z.enum(["arriendo", "venta"]),
  tipo: z.enum(["casa", "departamento"]),
  titulo: z.string().trim().min(1, "Escribe un título").max(80, "Máximo 80 caracteres"),
  descripcion: opcional(z.string().trim()),
  precio: z.coerce.number().positive("El precio debe ser mayor a 0"),
  moneda: z.enum(["CLP", "UF"]),
  gastos_comunes: opcional(entero()),
  m2_construidos: opcional(z.coerce.number().positive()),
  m2_terreno: opcional(z.coerce.number().positive()),
  dormitorios: entero(),
  banos: entero(),
  estacionamientos: z.preprocess((v) => vacioAIndefinido(v) ?? 0, entero()),
  bodega: casilla,
  patio: casilla,
  amoblado: casilla,
  acepta_mascotas: z.enum(["si", "no", "consultar"]).default("consultar"),
  disponible_desde: opcional(z.iso.date()),
  renta_minima: opcional(entero()),
  requiere_aval: opcional(z.enum(["si", "no"]).transform((v) => v === "si")),
  meses_garantia: opcional(entero()),
  comuna_id: entero(1),
  sector_id: opcional(entero(1)),
  video_url: opcional(z.string().refine((u) => idYouTube(u) !== null, "Pega un link de YouTube")),
});

/** Datos privados (ADR-005): nunca se publican. */
export const esquemaPropiedadPrivado = z.object({
  direccion_exacta: z.string().trim().min(3, "Escribe la dirección"),
  lat: z.coerce.number().min(-90).max(90),
  lng: z.coerce.number().min(-180).max(180),
  notas_internas: opcional(z.string().trim()),
});

/** CA-06.1: nombre, teléfono o correo (al menos uno), mensaje opcional, consentimiento obligatorio. */
export const esquemaConsulta = z
  .object({
    codigo: entero(1),
    nombre: z.string().trim().min(2, "Escribe tu nombre").max(100),
    telefono: opcional(
      z
        .string()
        .trim()
        .regex(/^\+?[0-9 ]{8,20}$/, "Teléfono no válido"),
    ),
    email: opcional(z.email("Correo no válido")),
    mensaje: opcional(z.string().trim().max(1000)),
    consentimiento: casilla.refine((v) => v, "Debes aceptar la política de privacidad"),
  })
  .refine((c) => c.telefono || c.email, {
    message: "Deja un teléfono o un correo",
    path: ["telefono"],
  });

/** CA-16.1: datos editables de la inmobiliaria. */
export const esquemaInmobiliaria = z.object({
  nombre: z.string().trim().min(2).max(100),
  whatsapp: z.string().regex(/^[0-9]{8,15}$/, "Formato 569XXXXXXXX, sin +"),
  email_contacto: opcional(z.email()),
  dias_visible_cerrada: entero().max(60),
});

export type DatosPropiedad = z.infer<typeof esquemaPropiedad>;
export type DatosPropiedadPrivado = z.infer<typeof esquemaPropiedadPrivado>;
export type DatosConsulta = z.infer<typeof esquemaConsulta>;
export type DatosInmobiliaria = z.infer<typeof esquemaInmobiliaria>;
