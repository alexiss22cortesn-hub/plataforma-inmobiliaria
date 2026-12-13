import { describe, expect, it, vi } from "vitest";
import {
  conCache,
  normalizarHost,
  resolverInmobiliaria,
  type BuscarInmobiliaria,
} from "./inmobiliaria";

const tabla: Record<string, string> = {
  "dominio:casas.inmo-a.cl": "id-a",
  "slug:inmobiliaria-a": "id-a",
  "slug:inmobiliaria-b": "id-b",
};
const buscar: BuscarInmobiliaria = async (campo, valor) => tabla[`${campo}:${valor}`] ?? null;

describe("resolverInmobiliaria (T-011)", () => {
  it("host conocido usa su inmobiliaria aunque haya una por defecto", async () => {
    expect(await resolverInmobiliaria("Casas.Inmo-A.cl:443", buscar, "inmobiliaria-b")).toBe(
      "id-a",
    );
  });
  it("host desconocido sin respaldo → null (404)", async () => {
    expect(await resolverInmobiliaria("otro.cl", buscar)).toBeNull();
  });
  it("host desconocido con respaldo → la inmobiliaria por defecto", async () => {
    expect(await resolverInmobiliaria("preview-123.vercel.app", buscar, "inmobiliaria-b")).toBe(
      "id-b",
    );
  });
  it("local (localhost:3000) usa INMOBILIARIA_POR_DEFECTO", async () => {
    expect(await resolverInmobiliaria("localhost:3000", buscar, "inmobiliaria-a")).toBe("id-a");
  });
  it("sin header host no falla", async () => {
    expect(await resolverInmobiliaria(null, buscar)).toBeNull();
  });
});

describe("normalizarHost", () => {
  it("quita puerto, punto final y mayúsculas", () => {
    expect(normalizarHost("EJEMPLO.cl.:8080")).toBe("ejemplo.cl");
  });
});

describe("conCache", () => {
  it("consulta una sola vez dentro del TTL, incluidos los no encontrados", async () => {
    const espia = vi.fn(buscar);
    const cacheada = conCache(espia, 60_000);
    await cacheada("dominio", "otro.cl");
    await cacheada("dominio", "otro.cl");
    expect(espia).toHaveBeenCalledTimes(1);
  });
});
