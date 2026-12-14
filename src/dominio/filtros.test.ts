import { describe, expect, it } from "vitest";
import { aQuery, hayFiltros, leerFiltros } from "./filtros";

describe("filtros del catálogo (RF-011)", () => {
  it("por defecto: arriendo, pesos, página 1", () => {
    expect(leerFiltros({})).toEqual({ operacion: "arriendo", moneda: "CLP", pagina: 1 });
  });

  it("lee todos los filtros y la query canónica los reproduce (CA-02.2)", () => {
    const f = leerFiltros({
      operacion: "venta",
      comuna: "7301",
      sector: "4",
      tipo: "casa",
      moneda: "UF",
      precio_min: "2.000",
      precio_max: "3500,5",
      dorm: "3",
      banos: "2",
      estac: "1",
      mascotas: "1",
      pagina: "2",
    });
    expect(f).toMatchObject({ precio_min: 2000, precio_max: 3500.5, comuna: 7301, sector: 4 });
    const q = new URLSearchParams(aQuery(f));
    expect(leerFiltros(Object.fromEntries(q))).toEqual(f);
  });

  it("ignora valores inválidos en vez de fallar", () => {
    expect(
      leerFiltros({ operacion: "otra", tipo: "castillo", dorm: "-1", pagina: "x", sector: "3" }),
    ).toEqual({ operacion: "arriendo", moneda: "CLP", pagina: 1 });
  });

  it("en pesos el precio es entero y acepta puntos de miles", () => {
    expect(leerFiltros({ precio_max: "450.000" }).precio_max).toBe(450000);
  });

  it("omite valores por defecto en la URL", () => {
    expect(aQuery(leerFiltros({ operacion: "arriendo", pagina: "1", moneda: "UF" }))).toBe("");
  });

  it("detecta si hay filtros para limpiar (CA-01.4)", () => {
    expect(hayFiltros(leerFiltros({ operacion: "venta" }))).toBe(false);
    expect(hayFiltros(leerFiltros({ mascotas: "1" }))).toBe(true);
  });
});
