import { describe, expect, it } from "vitest";
import { parsearMindicador } from "./uf";

describe("valor UF desde mindicador.cl (T-070)", () => {
  it("convierte la fecha UTC al día de Chile y redondea a 2 decimales", () => {
    const r = parsearMindicador({
      codigo: "uf",
      serie: [
        { fecha: "2026-12-13T03:00:00.000Z", valor: 39500.123 },
        { fecha: "2026-12-12T03:00:00.000Z", valor: 39495.5 },
      ],
    });
    expect(r).toEqual([
      { fecha: "2026-12-13", valor: 39500.12 },
      { fecha: "2026-12-12", valor: 39495.5 },
    ]);
  });

  it("descarta valores absurdos y falla si no hay serie", () => {
    expect(
      parsearMindicador({
        serie: [
          { fecha: "x", valor: 1 },
          { fecha: "2026-12-13T03:00:00Z", valor: 0 },
        ],
      }),
    ).toEqual([]);
    expect(() => parsearMindicador({ error: "caído" })).toThrow();
  });
});
