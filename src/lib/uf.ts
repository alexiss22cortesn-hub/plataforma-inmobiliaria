// Valor UF diario desde mindicador.cl (RF-012, plan §5.1). Lógica pura y probada.

const diaChile = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Santiago" });

/** Respuesta de https://mindicador.cl/api/uf → [{ fecha: "2026-12-13", valor: 39500.12 }] (fecha de Chile). */
export function parsearMindicador(json: unknown): { fecha: string; valor: number }[] {
  const serie = (json as { serie?: unknown })?.serie;
  if (!Array.isArray(serie)) throw new Error("Respuesta de mindicador sin serie");
  return serie
    .map((x: { fecha?: unknown; valor?: unknown }) => {
      const t = Date.parse(String(x?.fecha));
      const valor = Number(x?.valor);
      return Number.isFinite(t) && valor > 1000 && valor < 1_000_000
        ? { fecha: diaChile.format(new Date(t)), valor: Math.round(valor * 100) / 100 }
        : null;
    })
    .filter((x): x is { fecha: string; valor: number } => x !== null);
}
