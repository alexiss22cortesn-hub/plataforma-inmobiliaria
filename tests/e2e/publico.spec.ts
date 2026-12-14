import { expect, test } from "@playwright/test";
import { ingresar } from "./ayudantes";

// Fase 5 y 6: sitio público de la inmobiliaria A del seed (host localhost → INMOBILIARIA_POR_DEFECTO).
// Las pruebas no dependen de la cantidad exacta de propiedades: otras pruebas crean más.

const ORDEN = ["Disponible", "Próximamente", "Reservada", "Arrendada", "Vendida"];
const ipAzar = () =>
  `10.${(Math.random() * 255) | 0}.${(Math.random() * 255) | 0}.${(Math.random() * 255) | 0}`;

test("T-050: catálogo con tarjetas completas, ordenado por estado", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Propiedades en arriendo" })).toBeVisible();
  const tarjeta = page.getByTestId("tarjeta").filter({ hasText: "Casa 3D2B con patio, Centro" });
  await expect(tarjeta).toContainText("$ 450.000");
  await expect(tarjeta).toContainText("≈ UF 11,4");
  await expect(tarjeta).toContainText("3 dorm. · 2 baños");
  const estados = await page.getByTestId("tarjeta").locator("span.absolute").allInnerTexts();
  const indices = estados.map((e) => ORDEN.indexOf(e));
  expect(indices).toEqual([...indices].sort((a, b) => a - b)); // CA-01.3
  await expect(page.getByText("Depto 3D2B borrador")).toHaveCount(0); // CA-01.2
});

test("T-051: link filtrado reproduce el resultado; filtro en UF encuentra propiedad en pesos", async ({
  page,
}) => {
  await page.goto("/?operacion=venta&moneda=UF&precio_min=3000&precio_max=3300");
  await expect(page.getByTestId("tarjeta").filter({ hasText: "Sector Norte" })).toBeVisible();
  await page.goto("/?moneda=UF&precio_min=11,3&precio_max=11,5");
  await expect(page.getByTestId("tarjeta")).toHaveCount(1);
  await expect(page.getByTestId("tarjeta")).toContainText("$ 450.000");

  // sin resultados: mensaje, limpiar filtros y WhatsApp (CA-01.4)
  await page.goto("/?dorm=4&banos=3&mascotas=1");
  await expect(page.getByText("No encontramos propiedades")).toBeVisible();
  await page.getByRole("link", { name: "Limpiar filtros" }).click();
  await expect(page).toHaveURL(/\/$/);
});

test("T-051: el panel de filtros muestra el conteo antes de aplicar y deja la URL limpia", async ({
  page,
  isMobile,
}) => {
  await page.goto("/");
  if (isMobile) await page.getByRole("button", { name: "Filtros" }).click();
  const filtros = page.locator("#filtros");
  const { total } = await (await page.request.get("/api/catalogo/conteo?tipo=departamento")).json();
  await filtros.getByLabel("Tipo").selectOption("departamento");
  const boton = filtros.getByRole("button", {
    name: total === 1 ? "Ver 1 resultado" : `Ver ${total} resultados`,
  });
  await expect(boton).toBeVisible();
  await boton.click();
  await expect(page).toHaveURL(/\/\?tipo=departamento$/);
  await expect(page.getByTestId("tarjeta")).toHaveCount(total);
});

test("T-052/T-053/T-054: ficha con precio doble, zona aproximada, recorrido y sin dirección exacta", async ({
  page,
}) => {
  const respuestas: string[] = [];
  page.on("response", async (r) => {
    if (/text|json|javascript|x-component/.test(r.headers()["content-type"] ?? ""))
      respuestas.push(await r.text().catch(() => ""));
  });
  await page.goto("/");
  await page.getByRole("link", { name: "Casa 3D2B con patio, Centro" }).click();
  await expect(page).toHaveURL(/\/propiedades\/\d+-casa-3d2b/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Casa 3D2B con patio, Centro");
  await expect(page.getByText(/^Valor UF al \d\d-\d\d-\d{4}: \$ 39\.500,12$/)).toBeVisible();
  await expect(page.locator("dt", { hasText: "Acepta mascotas" })).toBeVisible();
  await expect(page.getByText("Renta mínima")).toHaveCount(0); // CA-03.1: vacíos no se muestran

  // T-053: el mapa carga diferido y la dirección exacta no viaja nunca
  await page.getByTestId("mapa-aproximado").scrollIntoViewIfNeeded();
  await expect(page.locator(".leaflet-interactive")).toBeVisible();
  expect(await page.content()).not.toContain("Calle Ficticia");
  expect(respuestas.join("\n")).not.toContain("Calle Ficticia");

  // T-054: recorrido (fotos sin ambiente → "Otras fotos"), visor a pantalla completa
  await page.getByRole("button", { name: /Otras fotos · 3 fotos/ }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByRole("img", { name: "Otras fotos, foto 1 de 3" })).toBeAttached();
  await page.getByRole("button", { name: "Cerrar" }).click();

  // plan §5.2: un slug viejo lleva al correcto
  const codigo = /propiedades\/(\d+)-/.exec(page.url())![1];
  await page.goto(`/propiedades/${codigo}-slug-viejo`);
  await expect(page).toHaveURL(new RegExp(`/propiedades/${codigo}-casa-3d2b$`));
});

test("T-052: reservada y arrendada avisan arriba de todo (CA-03.4)", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Casa 2D1B recién arrendada" }).click();
  await expect(page.getByTestId("aviso-estado")).toHaveText("Esta propiedad ya fue arrendada.");
});

test("T-055: ficha no visible muestra mensaje y sugerencias", async ({ page }) => {
  await page.goto("/propiedades/999999-no-existe");
  await expect(
    page.getByRole("heading", { name: "Esta propiedad ya no está disponible" }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "Ver todas las propiedades" })).toBeVisible();
});

test("T-060: WhatsApp con mensaje prellenado y conteo anónimo", async ({ page, context }) => {
  await context.route("https://wa.me/**", (r) => r.abort());
  await page.goto("/");
  await page.getByRole("link", { name: "Casa 3D2B con patio, Centro" }).click();
  const boton = page.getByRole("link", { name: "Escribir por WhatsApp" });
  await expect(boton).toBeVisible(); // CA-05.2: fijo abajo en móvil, visible siempre
  const href = (await boton.getAttribute("href"))!;
  const codigo = /propiedades\/(\d+)-/.exec(page.url())![1];
  expect(href).toMatch(/^https:\/\/wa\.me\/56900000001\?text=/);
  expect(decodeURIComponent(href.split("text=")[1])).toBe(
    `Hola, me interesa la propiedad código ${codigo}: ${page.url()}`,
  );
  const [conteo] = await Promise.all([
    page.waitForRequest((r) => r.url().includes(`/api/contacto?codigo=${codigo}`)),
    boton.click(),
  ]);
  expect(conteo.method()).toBe("POST");
  expect(conteo.postData() ?? "").toBe(""); // sin datos de la persona
});

test("T-061/T-063: consulta con consentimiento llega al panel; atender, deshacer y eliminar", async ({
  page,
  browser,
}) => {
  await page.setExtraHTTPHeaders({ "x-forwarded-for": ipAzar() });
  const nombre = `Cliente E2E ${Date.now()}`;
  await page.goto("/");
  await page.getByRole("link", { name: "Casa 3D2B con patio, Centro" }).click();
  const form = page.locator("form").filter({ hasText: "Déjanos tu consulta" });
  await form.getByLabel("Nombre").fill(nombre);
  await form.getByRole("button", { name: "Enviar consulta" }).click();
  await expect(form.locator("p[role=alert]")).toBeVisible(); // muy rápido o incompleto
  await page.waitForTimeout(3100); // CA-06.3: tiempo mínimo de llenado
  await form.getByRole("button", { name: "Enviar consulta" }).click();
  await expect(form.getByText("Deja un teléfono o un correo")).toBeVisible();
  await form.getByLabel("Teléfono").fill("9 8765 4321");
  await form.getByRole("button", { name: "Enviar consulta" }).click();
  await expect(form.getByText("Debes aceptar la política de privacidad")).toBeVisible();
  await form.getByRole("checkbox").check();
  await form.getByRole("button", { name: "Enviar consulta" }).click();
  await expect(page.getByText("¡Gracias! Recibimos tu consulta")).toBeVisible();

  const admin = await (await browser.newContext()).newPage();
  await ingresar(admin, "admin-a@ejemplo.cl");
  await expect(admin.getByRole("link", { name: /Consultas/ })).toContainText(/\d+/); // CA-14.4
  await admin.getByRole("link", { name: /Consultas/ }).click();
  const fila = admin.getByTestId("consulta").filter({ hasText: nombre });
  await expect(fila).toContainText("Sin atender");
  await expect(fila.getByRole("link", { name: "Abrir WhatsApp" })).toHaveAttribute(
    "href",
    "https://wa.me/56987654321",
  );
  await fila.getByRole("button", { name: "Marcar atendida" }).click();
  await expect(fila).toContainText("Atendida");
  await fila.getByRole("button", { name: "Marcar sin atender" }).click();
  await expect(fila).toContainText("Sin atender");
  admin.once("dialog", (d) => d.accept());
  await fila.getByRole("button", { name: "Eliminar" }).click();
  await expect(fila).toHaveCount(0);
  await admin.context().close();
});

test("T-035/T-071: cambios del panel se ven al instante en el sitio público", async ({
  page,
  browser,
}) => {
  const admin = await (await browser.newContext()).newPage();
  await ingresar(admin, "admin-a@ejemplo.cl");

  // T-071: datos de la inmobiliaria
  await admin.getByRole("link", { name: "Inmobiliaria" }).click();
  const nombre = admin.getByLabel("Nombre");
  await nombre.fill("Inmobiliaria A renovada");
  await admin.getByRole("button", { name: "Guardar" }).click();
  await expect(admin.getByRole("status")).toHaveText("Datos guardados.");
  await page.goto("/");
  await expect(page.getByRole("banner")).toContainText("Inmobiliaria A renovada");
  await nombre.fill("Inmobiliaria A (dev)");
  await admin.getByRole("button", { name: "Guardar" }).click();
  await expect(admin.getByRole("status")).toHaveText("Datos guardados.");

  // T-035: cambio de estado reflejado en la ficha pública
  await admin.goto("/admin/propiedades?q=Casa%204D2B%20en%20Molina");
  const fila = admin.locator("li[data-codigo]");
  const codigo = await fila.getAttribute("data-codigo");
  await Promise.all([
    admin.waitForResponse((r) => r.request().method() === "POST"),
    fila.getByRole("combobox").selectOption("reservada"),
  ]);
  await page.goto(`/propiedades/${codigo}`);
  await expect(page.getByTestId("aviso-estado")).toHaveText("Esta propiedad está reservada.");
  await Promise.all([
    admin.waitForResponse((r) => r.request().method() === "POST"),
    fila.getByRole("combobox").selectOption("proximamente"),
  ]);
  await page.reload();
  await expect(page.getByTestId("aviso-estado")).toHaveCount(0);
  await admin.context().close();
});

test("T-064/T-083: política de privacidad provisional y aviso de demostración", async ({
  page,
}) => {
  await page.goto("/privacidad");
  await expect(page.getByTestId("borrador-legal")).toBeVisible();
  await expect(page.getByText("Sitio de demostración")).toHaveCount(0);
  await page.goto("http://b.localhost:3100/"); // la inmobiliaria B del seed es de demostración
  await expect(page.getByText("Sitio de demostración: propiedades ficticias")).toBeVisible();
});
