import { describe, expect, it } from "vitest";
import { esquemaConsulta, esquemaPropiedad, esquemaPropiedadPrivado } from "./esquemas";

const formulario = {
  operacion: "arriendo",
  tipo: "casa",
  titulo: "Casa 3D2B",
  precio: "450000",
  moneda: "CLP",
  dormitorios: "3",
  banos: "2",
  estacionamientos: "",
  gastos_comunes: "",
  comuna_id: "7301",
  patio: "on",
};

describe("esquemaPropiedad (T-024, CA-11.1)", () => {
  it("convierte FormData: números, vacíos y casillas", () => {
    const r = esquemaPropiedad.parse(formulario);
    expect(r).toMatchObject({
      precio: 450000,
      dormitorios: 3,
      estacionamientos: 0,
      patio: true,
      bodega: false,
    });
    expect(r.gastos_comunes).toBeUndefined();
    expect(r.acepta_mascotas).toBe("consultar");
  });
  it("rechaza sin campos mínimos (tipo, precio, comuna)", () => {
    const r = esquemaPropiedad.safeParse({ ...formulario, tipo: "", precio: "0", comuna_id: "" });
    expect(r.success).toBe(false);
    expect(r.error?.issues.map((i) => i.path[0])).toEqual(
      expect.arrayContaining(["tipo", "precio", "comuna_id"]),
    );
  });
  it("título de más de 80 caracteres", () => {
    expect(esquemaPropiedad.safeParse({ ...formulario, titulo: "x".repeat(81) }).success).toBe(
      false,
    );
  });
  it("privado exige dirección y punto", () => {
    expect(
      esquemaPropiedadPrivado.safeParse({ direccion_exacta: "", lat: "", lng: "" }).success,
    ).toBe(false);
  });
});

describe("esquemaConsulta (CA-06.1)", () => {
  const base = { codigo: "12", nombre: "Ana", telefono: "+56 9 1234 5678", consentimiento: "on" };
  it("válida con teléfono y consentimiento", () => {
    expect(esquemaConsulta.safeParse(base).success).toBe(true);
  });
  it("exige teléfono o correo", () => {
    expect(esquemaConsulta.safeParse({ ...base, telefono: "" }).success).toBe(false);
    expect(
      esquemaConsulta.safeParse({ ...base, telefono: "", email: "ana@ejemplo.cl" }).success,
    ).toBe(true);
  });
  it("exige consentimiento", () => {
    expect(esquemaConsulta.safeParse({ ...base, consentimiento: undefined }).success).toBe(false);
  });
});
