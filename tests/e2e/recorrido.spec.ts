import { expect, test } from "@playwright/test";
import { crearPropiedad, fotoGrande, imagenChica, ingresar } from "./ayudantes";

test.setTimeout(180_000);

test("Fase 4: fotos de 8 MB comprimidas, ambientes, portada, plano, vista previa y publicar", async ({
  page,
}) => {
  await ingresar(page);
  const id = await crearPropiedad(page, `Casa recorrido ${Date.now()}`);
  await page.getByRole("link", { name: "Fotos y recorrido" }).click();

  // T-040: 3 fotos grandes en paralelo; cada archivo final < 400 KB (CA-12.1, CA-12.8)
  const fotos = await Promise.all([1, 2, 3].map((i) => fotoGrande(page, `celular-${i}.jpg`)));
  for (const f of fotos) expect(f.buffer.length).toBeGreaterThan(8 * 1024 * 1024);
  await page.getByText("Subir fotos").locator("input[type=file]").setInputFiles(fotos);
  await expect(page.getByTestId("foto")).toHaveCount(3, { timeout: 120_000 });
  for (const src of await page
    .getByTestId("foto")
    .locator("img")
    .evaluateAll((imgs) => imgs.map((i) => (i as HTMLImageElement).src))) {
    for (const url of [src, src.replace(/-min\.(webp|jpg)$/, ".$1")]) {
      const r = await page.request.get(url);
      expect(r.ok()).toBe(true);
      expect((await r.body()).length).toBeLessThan(400 * 1024);
    }
  }
  // la primera foto queda de portada automáticamente
  await expect(page.getByTestId("foto").getByText("Portada", { exact: true })).toHaveCount(1);

  // T-041: ambientes estándar (CA-12.3), renombrar, ordenar, asignar y elegir portada
  await page.getByRole("button", { name: "Crear ambientes estándar" }).click();
  await expect(page.getByTestId("ambiente")).toHaveCount(10);
  await expect(page.getByLabel("Nombre del ambiente").nth(4)).toHaveValue("Dormitorio 1");
  await page.getByLabel("Nombre del ambiente").nth(4).fill("Dormitorio principal");
  await page.getByLabel("Nombre del ambiente").nth(4).blur();
  await page.getByRole("button", { name: "Subir Dormitorio principal" }).click();
  await expect(page.getByLabel("Nombre del ambiente").nth(3)).toHaveValue("Dormitorio principal");

  // las fotos sin ambiente van primero: se asigna siempre la primera y se espera el re-render
  const primera = page.getByTestId("foto").first().getByLabel("Ambiente de la foto");
  for (const ambiente of ["Living", "Living", "Cocina"]) {
    await expect(primera).toHaveValue("");
    await primera.selectOption({ label: ambiente });
  }
  await expect(page.getByRole("heading", { name: "Sin ambiente" })).toHaveCount(0);
  await page.getByTestId("foto").last().getByRole("button", { name: "Usar de portada" }).click();
  await expect(page.getByTestId("foto").last().getByText("Portada", { exact: true })).toBeVisible();

  // T-042: plano y ubicar un ambiente con un toque; posición guardada en %
  await page
    .getByText("Subir plano")
    .locator("input[type=file]")
    .setInputFiles(await imagenChica(page, "plano.png"));
  const plano = page.getByTestId("plano");
  await expect(plano.locator("img")).toBeVisible({ timeout: 30_000 });
  await page.getByRole("button", { name: "Living", exact: true }).click();
  await plano.locator("img").click({ position: { x: 10, y: 10 } });
  await expect(page.getByRole("button", { name: "Living ✓" })).toBeVisible();
  await page.reload();
  const punto = page.getByTestId("plano").locator("span", { hasText: "Living" });
  const left = await punto.evaluate((e) => (e as HTMLElement).style.left);
  expect(left).toMatch(/^\d+(\.\d+)?%$/);

  // T-044: vista previa con el recorrido como lo verá el cliente
  await page.goto(`/admin/propiedades/${id}/vista-previa`);
  await expect(
    page.getByTestId("plano-publico").getByRole("button", { name: "Living" }),
  ).toBeVisible();
  await page.getByRole("button", { name: /Living · 2 fotos/ }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByRole("img", { name: "Living, foto 1 de 2" })).toBeVisible();
  await page.getByRole("button", { name: "Ambiente siguiente →" }).click();
  await expect(page.getByRole("heading", { name: "Cocina" })).toBeVisible();
  await page.getByRole("button", { name: "Cerrar" }).click();

  // con 3 fotos ya se puede publicar (CA-11.3)
  await page.goto(`/admin/propiedades/${id}`);
  await page.getByRole("button", { name: "Publicar" }).click();
  await expect(page.getByText("Publicada: visible en el sitio.")).toBeVisible();

  // T-036 / CA-11.7: publicada con 3 fotos, no se puede borrar una
  await page.goto(`/admin/propiedades/${id}/recorrido`);
  page.once("dialog", (d) => d.accept());
  await page.getByTestId("foto").first().getByRole("button", { name: "Eliminar" }).click();
  await expect(page.locator("p[role=alert]")).toContainText("al menos 3 fotos");
  await expect(page.getByTestId("foto")).toHaveCount(3);
});
