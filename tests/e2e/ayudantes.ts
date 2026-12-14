import { expect, type Page } from "@playwright/test";

export const CLAVE = "clave-dev-123";

export async function ingresar(page: Page, correo = "admin-a@ejemplo.cl") {
  await page.goto("/admin/login");
  await page.getByLabel("Correo").fill(correo);
  await page.getByLabel("Contraseña").fill(CLAVE);
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page).toHaveURL(/\/admin\/propiedades$/);
}

/** Crea una propiedad borrador 3D2B y deja la página en su ficha del panel. Devuelve su id. */
export async function crearPropiedad(page: Page, titulo: string) {
  await page.goto("/admin/propiedades/nueva");
  await page.getByLabel("Título corto").fill(titulo);
  await page.getByLabel("Precio", { exact: true }).fill("420000");
  await page.getByLabel("Dormitorios").fill("3");
  await page.getByLabel("Baños").fill("2");
  await page.getByLabel("Patio").check();
  await page.getByLabel("Comuna").selectOption({ label: "Curicó" });
  await page.getByLabel("Dirección exacta (privada)").fill("Calle de Prueba 123");
  await page.getByTestId("mapa").click();
  await page.getByRole("button", { name: "Guardar" }).click();
  await expect(page.getByRole("status")).toHaveText("Cambios guardados.");
  return page.url().match(/propiedades\/([0-9a-f-]{36})/)![1];
}

/** Genera en el navegador un JPEG con ruido (≥ 8 MB, poco comprimible), como una foto grande de celular. */
export async function fotoGrande(page: Page, nombre: string) {
  const base64 = await page.evaluate(async () => {
    const c = document.createElement("canvas");
    c.width = 4000;
    c.height = 3000;
    const ctx = c.getContext("2d")!;
    const img = ctx.createImageData(c.width, c.height);
    for (let i = 0; i < img.data.length; i++)
      img.data[i] = i % 4 === 3 ? 255 : (Math.random() * 255) | 0;
    ctx.putImageData(img, 0, 0);
    const blob: Blob = await new Promise((r) => c.toBlob((b) => r(b!), "image/jpeg", 0.95));
    const bytes = new Uint8Array(await blob.arrayBuffer());
    let s = "";
    for (let i = 0; i < bytes.length; i += 0x8000)
      s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    return btoa(s);
  });
  return { name: nombre, mimeType: "image/jpeg", buffer: Buffer.from(base64, "base64") };
}

/** Imagen pequeña válida (plano o foto liviana). */
export async function imagenChica(page: Page, nombre: string, color = "#88aacc") {
  const base64 = await page.evaluate(async (color) => {
    const c = document.createElement("canvas");
    c.width = 800;
    c.height = 600;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 800, 600);
    ctx.strokeRect(50, 50, 700, 500);
    const blob: Blob = await new Promise((r) => c.toBlob((b) => r(b!), "image/png"));
    const bytes = new Uint8Array(await blob.arrayBuffer());
    return btoa(String.fromCharCode(...bytes));
  }, color);
  return { name: nombre, mimeType: "image/png", buffer: Buffer.from(base64, "base64") };
}
