import { describe, expect, it } from "vitest";
import {
  formatearCLP,
  formatearFecha,
  formatearUF,
  referenciaUF,
  textoPrecio,
  textoValorUF,
} from "./precio";

const UF = 39500.12;

describe("precio (T-020, spec §6.1)", () => {
  it("ingresado en UF: UF 3.200 · ≈ $ 126.400.000", () => {
    expect(
      textoPrecio({
        precio: 3200,
        moneda: "UF",
        precio_clp: Math.round(3200 * UF),
        precio_uf: 3200,
      }),
    ).toEqual({
      oficial: "UF 3.200",
      referencia: "≈ $ 126.400.000",
    });
  });
  it("ingresado en pesos: $ 450.000 · ≈ UF 11,4", () => {
    expect(
      textoPrecio({ precio: 450000, moneda: "CLP", precio_clp: 450000, precio_uf: 450000 / UF }),
    ).toEqual({
      oficial: "$ 450.000",
      referencia: "≈ UF 11,4",
    });
  });
  it("UF de referencia con dos decimales bajo 10", () => {
    expect(referenciaUF(5.254)).toBe("≈ UF 5,25");
    expect(referenciaUF(150.26)).toBe("≈ UF 150,3");
  });
  it("sin valor UF no hay referencia", () => {
    expect(
      textoPrecio({ precio: 3200, moneda: "UF", precio_clp: null, precio_uf: 3200 }).referencia,
    ).toBeNull();
  });
  it("formato chileno (RNF-06)", () => {
    expect(formatearCLP(450000)).toBe("$ 450.000");
    expect(formatearUF(18.5)).toBe("UF 18,5");
    expect(formatearFecha("2026-12-05")).toBe("05-12-2026");
    expect(textoValorUF("2026-12-12", 39500.12)).toBe("Valor UF al 12-12-2026: $ 39.500,12");
  });
});
