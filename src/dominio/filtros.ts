// Filtros del catálogo representados en la URL (HU-02, RF-010, RF-011, RF-012). Lógica pura.

import type { Operacion } from "./estados";
import type { Moneda } from "./precio";

export const POR_PAGINA = 24;

export interface Filtros {
  operacion: Operacion;
  comuna?: number;
  sector?: number;
  tipo?: "casa" | "departamento";
  moneda: Moneda;
  precio_min?: number;
  precio_max?: number;
  dorm?: number;
  banos?: number;
  estac?: true;
  mascotas?: true;
  pagina: number;
}

type Params = Record<string, string | string[] | undefined>;

function texto(v: string | string[] | undefined): string | undefined {
  const s = (Array.isArray(v) ? v[0] : v)?.trim();
  return s ? s : undefined;
}

/** Número positivo o undefined, en formato chileno: "1.500.000" = 1500000, "18,5" = 18.5 (RNF-06). */
function numero(v: string | string[] | undefined, decimales = false): number | undefined {
  const s = texto(v)?.replace(/\./g, "").replace(",", ".");
  if (!s) return undefined;
  const n = Number(s);
  if (!Number.isFinite(n) || n <= 0) return undefined;
  return decimales ? n : Math.floor(n);
}

/** Lee los filtros de `searchParams`. Valores inválidos se ignoran (un link viejo nunca rompe la página). */
export function leerFiltros(p: Params): Filtros {
  const tipo = texto(p.tipo);
  const moneda = texto(p.moneda);
  const f: Filtros = {
    operacion: texto(p.operacion) === "venta" ? "venta" : "arriendo",
    moneda: moneda === "UF" ? "UF" : "CLP",
    pagina: numero(p.pagina) ?? 1,
  };
  const comuna = numero(p.comuna);
  if (comuna) f.comuna = comuna;
  const sector = numero(p.sector);
  if (sector && comuna) f.sector = sector;
  if (tipo === "casa" || tipo === "departamento") f.tipo = tipo;
  const min = numero(p.precio_min, f.moneda === "UF");
  const max = numero(p.precio_max, f.moneda === "UF");
  if (min) f.precio_min = min;
  if (max) f.precio_max = max;
  const dorm = numero(p.dorm);
  if (dorm) f.dorm = Math.min(dorm, 10);
  const banos = numero(p.banos);
  if (banos) f.banos = Math.min(banos, 10);
  if (texto(p.estac) === "1") f.estac = true;
  if (texto(p.mascotas) === "1") f.mascotas = true;
  return f;
}

/** Query string canónica (sin valores por defecto), para links compartibles y la paginación. */
export function aQuery(f: Partial<Filtros>): string {
  const q = new URLSearchParams();
  if (f.operacion && f.operacion !== "arriendo") q.set("operacion", f.operacion);
  if (f.comuna) q.set("comuna", String(f.comuna));
  if (f.sector) q.set("sector", String(f.sector));
  if (f.tipo) q.set("tipo", f.tipo);
  if ((f.precio_min || f.precio_max) && f.moneda === "UF") q.set("moneda", "UF");
  // decimales con coma (formato chileno): "3500.5" se leería como 35005 por el punto de miles
  if (f.precio_min) q.set("precio_min", String(f.precio_min).replace(".", ","));
  if (f.precio_max) q.set("precio_max", String(f.precio_max).replace(".", ","));
  if (f.dorm) q.set("dorm", String(f.dorm));
  if (f.banos) q.set("banos", String(f.banos));
  if (f.estac) q.set("estac", "1");
  if (f.mascotas) q.set("mascotas", "1");
  if (f.pagina && f.pagina > 1) q.set("pagina", String(f.pagina));
  const s = q.toString();
  return s ? `?${s}` : "";
}

/** ¿Hay algún filtro aparte de la operación y la página? (CA-01.4: botón "limpiar filtros") */
export function hayFiltros(f: Filtros): boolean {
  return Boolean(
    f.comuna ||
    f.tipo ||
    f.precio_min ||
    f.precio_max ||
    f.dorm ||
    f.banos ||
    f.estac ||
    f.mascotas,
  );
}
