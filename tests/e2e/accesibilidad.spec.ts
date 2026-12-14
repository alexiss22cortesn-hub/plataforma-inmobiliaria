import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// T-073 / RNF-02: páginas públicas sin errores graves de accesibilidad (WCAG 2.1 AA).
for (const [nombre, ruta] of [
  ["catálogo", "/"],
  ["ficha", "/propiedades/1-casa-3d2b"],
  ["no disponible", "/propiedades/999999-x"],
  ["privacidad", "/privacidad"],
]) {
  test(`T-073: ${nombre} sin violaciones graves de accesibilidad`, async ({ page }) => {
    await page.goto(ruta);
    await page.locator("main").first().waitFor();
    const r = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    const graves = r.violations
      .filter((v) => v.impact === "serious" || v.impact === "critical")
      .map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
    expect(graves).toEqual([]);
  });
}
