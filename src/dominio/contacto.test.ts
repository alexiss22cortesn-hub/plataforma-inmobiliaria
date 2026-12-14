import { describe, expect, it } from "vitest";
import { enlaceWhatsApp, mensajePropiedad, numeroWhatsApp } from "./contacto";

describe("contacto por WhatsApp (RF-040)", () => {
  it("arma el mensaje de CA-05.1 y lo codifica en el enlace", () => {
    const m = mensajePropiedad(123, "https://casas.cl/propiedades/123-casa");
    expect(m).toBe(
      "Hola, me interesa la propiedad código 123: https://casas.cl/propiedades/123-casa",
    );
    expect(enlaceWhatsApp("+56 9 1111 2222", m)).toBe(
      `https://wa.me/56911112222?text=${encodeURIComponent(m)}`,
    );
  });

  it("normaliza teléfonos chilenos escritos por el cliente", () => {
    expect(numeroWhatsApp("9 8765 4321")).toBe("56987654321");
    expect(numeroWhatsApp("+56 9 8765 4321")).toBe("56987654321");
    expect(numeroWhatsApp("abc")).toBeNull();
  });
});
