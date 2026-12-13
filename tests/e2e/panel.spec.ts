import { expect, test, type Page } from "@playwright/test";

const CLAVE = "clave-dev-123";

async function ingresar(page: Page, correo: string) {
  await page.goto("/admin/login");
  await page.getByLabel("Correo").fill(correo);
  await page.getByLabel("Contraseña").fill(CLAVE);
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page).toHaveURL(/\/admin\/propiedades$/);
}

test("T-030: sin sesión el panel redirige al login", async ({ page }) => {
  await page.goto("/admin/propiedades");
  await expect(page).toHaveURL(/\/admin\/login$/);
});

test("T-030: clave incorrecta muestra error", async ({ page }) => {
  await page.goto("/admin/login");
  await page.getByLabel("Correo").fill("admin-a@ejemplo.cl");
  await page.getByLabel("Contraseña").fill("mala");
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page.locator("p[role=alert]")).toHaveText("Correo o contraseña incorrectos");
});

test("T-030: el admin de A no abre una propiedad de B", async ({ browser }) => {
  const b = await browser.newPage();
  await ingresar(b, "admin-b@ejemplo.cl");
  const urlDeB = await b.getByRole("link", { name: /Casa de B en Romeral/ }).getAttribute("href");
  await b.close();

  const a = await browser.newPage();
  await ingresar(a, "admin-a@ejemplo.cl");
  await expect(a.getByText("Casa de B en Romeral")).toHaveCount(0);
  // RLS no entrega la fila: se ve la página 404 y ningún dato de B (el código HTTP ya salió como 200 por streaming)
  await a.goto(urlDeB!);
  await expect(a.getByRole("heading", { name: "404" })).toBeVisible();
  await expect(a.getByText("Casa de B en Romeral")).toHaveCount(0);
  await a.close();
});

test("T-031: lista con búsqueda por código o texto y filtro por estado", async ({ page }) => {
  await ingresar(page, "admin-a@ejemplo.cl");
  await expect(page.getByText("Depto 3D2B borrador")).toBeVisible();
  await expect(page.getByText("Borrador", { exact: false }).first()).toBeVisible();

  await page.getByLabel("Buscar").fill("Molina");
  await page.getByRole("button", { name: "Buscar" }).click();
  await expect(page.locator("li[data-codigo]")).toHaveCount(1);

  const codigo = await page.locator("li[data-codigo]").first().getAttribute("data-codigo");
  await page.goto(`/admin/propiedades?q=${codigo}`);
  await expect(page.getByText("Casa 4D2B en Molina")).toBeVisible();

  await page.goto("/admin/propiedades?estado=reservada");
  await expect(page.getByText("Depto 2D1B cerca del centro")).toBeVisible();
  for (const select of await page.locator("li[data-codigo] select").all())
    await expect(select).toHaveValue("reservada");
});

test("T-032/T-033/T-034: crear queda borrador con código, no publica sin 3 fotos, estado con historial", async ({
  page,
}) => {
  const titulo = `Casa E2E ${Date.now()}`;
  await ingresar(page, "admin-a@ejemplo.cl");
  await page.getByRole("link", { name: "Nueva propiedad" }).click();

  await page.getByLabel("Título corto").fill(titulo);
  await page.getByLabel("Precio", { exact: true }).fill("420000");
  await page.getByLabel("Dormitorios").fill("3");
  await page.getByLabel("Baños").fill("2");
  await page.getByLabel("Comuna").selectOption({ label: "Curicó" });
  await page.getByLabel("Sector").selectOption({ label: "Centro" });
  await page.getByLabel("Dirección exacta (privada)").fill("Calle de Prueba 123");
  await page.getByTestId("mapa").click();
  await page.getByRole("button", { name: "Guardar" }).click();

  // CA-11.2: borrador con código
  await expect(page.getByRole("status")).toHaveText("Cambios guardados.");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(new RegExp(`#\\d+ ${titulo}`));
  await expect(page.getByText("Borrador: no se ve en el sitio.")).toBeVisible();

  // CA-11.3: no se publica con menos de 3 fotos
  await expect(page.getByText("Para publicar falta: al menos 3 fotos.")).toBeVisible();
  await page.getByRole("button", { name: "Publicar" }).click();
  await expect(page.locator("p[role=alert]")).toContainText("al menos 3 fotos");

  // HU-13: cambio de estado registrado con fecha y autor
  await page.getByLabel("Estado", { exact: true }).selectOption("disponible");
  await expect(page.getByTestId("historial").locator("li").first()).toContainText(
    "Próximamente → Disponible · admin-a@ejemplo.cl",
  );

  // CA-13.1: desde la lista, ≤ 2 toques
  await page.goto(`/admin/propiedades?q=${encodeURIComponent(titulo)}`);
  const fila = page.locator("li[data-codigo]");
  await Promise.all([
    page.waitForResponse((r) => r.request().method() === "POST"),
    fila.getByRole("combobox").selectOption("reservada"),
  ]);
  await page.reload();
  await expect(page.locator("li[data-codigo]").getByRole("combobox")).toHaveValue("reservada");
});

test("T-033: despublicar y volver a publicar sin perder datos", async ({ page }) => {
  await ingresar(page, "admin-a@ejemplo.cl");
  await page.getByRole("link", { name: /Casa 4D2B en Molina/ }).click();
  await page.getByRole("button", { name: "Despublicar" }).click();
  await expect(page.getByText("Borrador: no se ve en el sitio.")).toBeVisible();
  await page.getByRole("button", { name: "Publicar" }).click();
  await expect(page.getByText("Publicada: visible en el sitio.")).toBeVisible();
  await expect(page.getByLabel("Título corto")).toHaveValue("Casa 4D2B en Molina");
});
