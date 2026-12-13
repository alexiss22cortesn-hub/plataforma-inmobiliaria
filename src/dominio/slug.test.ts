import { describe, expect, it } from "vitest";
import { parsearSlugFicha, rutaFicha, slugPropiedad } from "./slug";

describe("slug (T-023, CA-03.3)", () => {
  it("legible, sin tildes ni eñes", () => {
    expect(slugPropiedad({ tipo: "casa", dormitorios: 3, banos: 2, lugar: "Curicó Peñón" })).toBe(
      "casa-3d2b-curico-penon",
    );
  });
  it("ruta estable con el código", () => {
    expect(rutaFicha(123, "casa-3d2b-centro")).toBe("/propiedades/123-casa-3d2b-centro");
  });
  it("parsea código y slug; solo código también sirve", () => {
    expect(parsearSlugFicha("123-casa-3d2b-centro")).toEqual({
      codigo: 123,
      slug: "casa-3d2b-centro",
    });
    expect(parsearSlugFicha("123")).toEqual({ codigo: 123, slug: "" });
    expect(parsearSlugFicha("casa-123")).toBeNull();
  });
});
