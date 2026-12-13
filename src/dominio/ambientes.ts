// Ambientes estándar y orden del recorrido (CA-12.3, CA-04.2, ADR-003)

export type TipoAmbiente =
  | "acceso"
  | "living"
  | "comedor"
  | "cocina"
  | "dormitorio"
  | "bano"
  | "patio"
  | "terraza"
  | "logia"
  | "estacionamiento"
  | "otro";

export interface AmbienteNuevo {
  tipo: TipoAmbiente;
  nombre: string;
  orden: number;
}

/** Orden estándar: acceso, living, comedor, cocina, dormitorios, baños, patio, otros. */
const ORDEN_TIPO: Record<TipoAmbiente, number> = {
  acceso: 1,
  living: 2,
  comedor: 3,
  cocina: 4,
  dormitorio: 5,
  bano: 6,
  patio: 7,
  terraza: 8,
  logia: 8,
  estacionamiento: 8,
  otro: 8,
};

function numerados(tipo: TipoAmbiente, base: string, n: number): Omit<AmbienteNuevo, "orden">[] {
  return Array.from({ length: n }, (_, i) => ({
    tipo,
    nombre: n === 1 ? base : `${base} ${i + 1}`,
  }));
}

/** CA-12.3: 3D2B → Acceso, Living, Comedor, Cocina, Dormitorio 1-3, Baño 1-2, Patio. */
export function ambientesEstandar(
  dormitorios: number,
  banos: number,
  patio = true,
): AmbienteNuevo[] {
  return [
    { tipo: "acceso" as const, nombre: "Acceso" },
    { tipo: "living" as const, nombre: "Living" },
    { tipo: "comedor" as const, nombre: "Comedor" },
    { tipo: "cocina" as const, nombre: "Cocina" },
    ...numerados("dormitorio", "Dormitorio", dormitorios),
    ...numerados("bano", "Baño", banos),
    ...(patio ? [{ tipo: "patio" as const, nombre: "Patio" }] : []),
  ].map((a, i) => ({ ...a, orden: i + 1 }));
}

/** CA-04.2: recorrido en lista sin plano → orden estándar por tipo y, dentro del tipo, el del admin. */
export function ordenarAmbientes<T extends { tipo: TipoAmbiente; orden: number }>(lista: T[]): T[] {
  return [...lista].sort((a, b) => ORDEN_TIPO[a.tipo] - ORDEN_TIPO[b.tipo] || a.orden - b.orden);
}
