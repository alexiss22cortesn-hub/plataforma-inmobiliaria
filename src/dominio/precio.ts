// Formato de precios en pesos y UF (spec §6.1, RF-012, RNF-06). La conversión se hace en v_catalogo.

export type Moneda = "CLP" | "UF";

const entero = new Intl.NumberFormat("es-CL", { maximumFractionDigits: 0 });

function decimales(n: number, max: number, min = 0) {
  return new Intl.NumberFormat("es-CL", {
    minimumFractionDigits: min,
    maximumFractionDigits: max,
  }).format(n);
}

/** 450000 → "$ 450.000" */
export function formatearCLP(monto: number): string {
  return `$ ${entero.format(Math.round(monto))}`;
}

/** Precio oficial en UF tal como se ingresó: 3200 → "UF 3.200", 18.5 → "UF 18,5" */
export function formatearUF(monto: number): string {
  return `UF ${decimales(monto, 2)}`;
}

/** Referencia en pesos: redondeada a miles. */
export function referenciaCLP(monto: number): string {
  return `≈ ${formatearCLP(Math.round(monto / 1000) * 1000)}`;
}

/** Referencia en UF: un decimal; dos si es menor a 10 (ver historial de la spec 2026-12-12). */
export function referenciaUF(monto: number): string {
  const d = monto < 10 ? 2 : 1;
  return `≈ UF ${decimales(monto, d, d)}`;
}

export interface PrecioCatalogo {
  precio: number;
  moneda: Moneda;
  precio_clp: number | null;
  precio_uf: number | null;
}

/** { oficial: "UF 3.200", referencia: "≈ $ 126.400.000" }. Sin valor UF conocido, referencia = null. */
export function textoPrecio(p: PrecioCatalogo): { oficial: string; referencia: string | null } {
  if (p.moneda === "UF") {
    return {
      oficial: formatearUF(p.precio),
      referencia: p.precio_clp == null ? null : referenciaCLP(p.precio_clp),
    };
  }
  return {
    oficial: formatearCLP(p.precio),
    referencia: p.precio_uf == null ? null : referenciaUF(p.precio_uf),
  };
}

/** "2026-12-12" → "12-12-2026" */
export function formatearFecha(iso: string): string {
  const [a, m, d] = iso.slice(0, 10).split("-");
  return `${d}-${m}-${a}`;
}

/** "Valor UF al 12-12-2026: $ 39.500,12" */
export function textoValorUF(fecha: string, valor: number): string {
  return `Valor UF al ${formatearFecha(fecha)}: $ ${decimales(valor, 2, 2)}`;
}
