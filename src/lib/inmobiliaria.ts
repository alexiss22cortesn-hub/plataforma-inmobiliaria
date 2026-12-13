// Resolución de la inmobiliaria por dominio (ADR-002). Lógica pura; el proxy le inyecta la búsqueda.

/** Header interno con el id de la inmobiliaria. El proxy borra el que venga del cliente. */
export const HEADER_INMOBILIARIA = "x-inmobiliaria-id";

export type BuscarInmobiliaria = (
  campo: "dominio" | "slug",
  valor: string,
) => Promise<string | null>;

/** "Casas.Ejemplo.cl:443" → "casas.ejemplo.cl" */
export function normalizarHost(host: string | null): string {
  return (host ?? "").trim().toLowerCase().replace(/:\d+$/, "").replace(/\.$/, "");
}

/**
 * Dominio conocido → su inmobiliaria. Si no, la de `porDefecto` (slug; solo en desarrollo y previews).
 * Sin coincidencia → null (el sitio responde 404).
 */
export async function resolverInmobiliaria(
  host: string | null,
  buscar: BuscarInmobiliaria,
  porDefecto?: string,
): Promise<string | null> {
  const dominio = normalizarHost(host);
  const id = dominio ? await buscar("dominio", dominio) : null;
  if (id) return id;
  return porDefecto ? buscar("slug", porDefecto) : null;
}

/** Envuelve una búsqueda con caché en memoria por `ttlMs` (también guarda los "no encontrado"). */
export function conCache(buscar: BuscarInmobiliaria, ttlMs = 5 * 60_000): BuscarInmobiliaria {
  const cache = new Map<string, { id: string | null; vence: number }>();
  return async (campo, valor) => {
    const clave = `${campo}:${valor}`;
    const hit = cache.get(clave);
    if (hit && hit.vence > Date.now()) return hit.id;
    const id = await buscar(campo, valor);
    cache.set(clave, { id, vence: Date.now() + ttlMs });
    return id;
  };
}
