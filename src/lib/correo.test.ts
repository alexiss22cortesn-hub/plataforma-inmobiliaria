import { afterEach, describe, expect, it, vi } from "vitest";
import { armarAviso, enviarAviso, type Aviso } from "./correo";

const aviso: Aviso = {
  email_contacto: "contacto@inmobiliaria.cl",
  inmobiliaria: "Inmobiliaria A",
  codigo: 12,
  titulo: "Casa 3D2B",
  nombre: "Ana",
  telefono: "+56 9 1111 2222",
  email: null,
  mensaje: "¿Aceptan perros?",
};

describe("aviso de consulta nueva (CA-06.4)", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("arma asunto y texto sin campos vacíos", () => {
    const { asunto, texto } = armarAviso(aviso, "https://a.cl/admin/consultas");
    expect(asunto).toBe("Nueva consulta por #12 Casa 3D2B");
    expect(texto).toContain("Teléfono: +56 9 1111 2222");
    expect(texto).not.toContain("Correo:");
    expect(texto).toContain("https://a.cl/admin/consultas");
  });

  it("sin clave no llama a la API", async () => {
    vi.stubEnv("RESEND_API_KEY", "");
    const f = vi.fn();
    expect(await enviarAviso(aviso, "u", f as unknown as typeof fetch)).toBe(false);
    expect(f).not.toHaveBeenCalled();
  });

  it("con clave envía a la inmobiliaria con responder-a del cliente", async () => {
    vi.stubEnv("RESEND_API_KEY", "re_prueba");
    const f = vi.fn().mockResolvedValue(new Response("{}", { status: 200 }));
    expect(await enviarAviso({ ...aviso, email: "ana@correo.cl" }, "u", f)).toBe(true);
    const cuerpo = JSON.parse(f.mock.calls[0][1].body);
    expect(cuerpo).toMatchObject({ to: ["contacto@inmobiliaria.cl"], reply_to: "ana@correo.cl" });
  });
});
