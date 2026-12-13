import { describe, expect, it } from "vitest";
import {
  ESTADOS_POR_OPERACION,
  esCerrado,
  estadoValido,
  ordenEstado,
  type Estado,
} from "./estados";

describe("estados (T-021)", () => {
  it("CA-13.2: arriendo no puede quedar vendida ni venta arrendada", () => {
    expect(estadoValido("arriendo", "vendida")).toBe(false);
    expect(estadoValido("venta", "arrendada")).toBe(false);
    expect(estadoValido("arriendo", "arrendada")).toBe(true);
    expect(ESTADOS_POR_OPERACION.venta).toEqual([
      "proximamente",
      "disponible",
      "reservada",
      "vendida",
    ]);
  });
  it("CA-01.3: orden Disponible, Próximamente, Reservada", () => {
    const estados: Estado[] = ["reservada", "proximamente", "disponible"];
    expect(estados.sort((a, b) => ordenEstado(a) - ordenEstado(b))).toEqual([
      "disponible",
      "proximamente",
      "reservada",
    ]);
  });
  it("cerrados", () => {
    expect(esCerrado("arrendada") && esCerrado("vendida") && !esCerrado("reservada")).toBe(true);
  });
});
