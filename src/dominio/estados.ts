// Estados de la propiedad (ADR-004, RF-030, CA-13.2, CA-01.3)

export type Operacion = "arriendo" | "venta";
export type Estado = "proximamente" | "disponible" | "reservada" | "arrendada" | "vendida";

export const ETIQUETA_ESTADO: Record<Estado, string> = {
  proximamente: "Próximamente",
  disponible: "Disponible",
  reservada: "Reservada",
  arrendada: "Arrendada",
  vendida: "Vendida",
};

export const ETIQUETA_OPERACION: Record<Operacion, string> = {
  arriendo: "Arriendo",
  venta: "Venta",
};

/** CA-13.2: estados posibles según la operación, en el orden del selector. */
export const ESTADOS_POR_OPERACION: Record<Operacion, readonly Estado[]> = {
  arriendo: ["proximamente", "disponible", "reservada", "arrendada"],
  venta: ["proximamente", "disponible", "reservada", "vendida"],
};

export function estadoValido(operacion: Operacion, estado: Estado): boolean {
  return ESTADOS_POR_OPERACION[operacion].includes(estado);
}

/** Arrendada o vendida: visible solo N días (RF-030). */
export function esCerrado(estado: Estado): boolean {
  return estado === "arrendada" || estado === "vendida";
}

/** CA-01.3: Disponible, luego Próximamente, luego Reservada (igual que v_catalogo.orden_estado). */
export function ordenEstado(estado: Estado): number {
  return { disponible: 1, proximamente: 2, reservada: 3, arrendada: 4, vendida: 4 }[estado];
}
