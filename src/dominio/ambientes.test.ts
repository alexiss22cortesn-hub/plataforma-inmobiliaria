import { describe, expect, it } from "vitest";
import { ambientesEstandar, ordenarAmbientes } from "./ambientes";

describe("ambientes (T-022)", () => {
  it("CA-12.3: 3D2B produce la lista estándar", () => {
    expect(ambientesEstandar(3, 2).map((a) => a.nombre)).toEqual([
      "Acceso",
      "Living",
      "Comedor",
      "Cocina",
      "Dormitorio 1",
      "Dormitorio 2",
      "Dormitorio 3",
      "Baño 1",
      "Baño 2",
      "Patio",
    ]);
  });
  it("un solo dormitorio o baño sin número; sin patio si no tiene", () => {
    expect(ambientesEstandar(1, 1, false).map((a) => a.nombre)).toEqual([
      "Acceso",
      "Living",
      "Comedor",
      "Cocina",
      "Dormitorio",
      "Baño",
    ]);
  });
  it("CA-04.2: ordena por tipo estándar y luego por orden", () => {
    const lista = [
      { tipo: "patio" as const, orden: 1 },
      { tipo: "dormitorio" as const, orden: 3 },
      { tipo: "living" as const, orden: 9 },
      { tipo: "dormitorio" as const, orden: 2 },
    ];
    expect(ordenarAmbientes(lista)).toEqual([lista[2], lista[3], lista[1], lista[0]]);
  });
});
