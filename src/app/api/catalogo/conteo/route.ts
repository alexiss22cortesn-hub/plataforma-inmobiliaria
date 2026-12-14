import { contarCatalogo, inmobiliariaActual } from "@/datos/publico";
import { leerFiltros } from "@/dominio/filtros";

/** CA-02.4: cuántos resultados daría un filtro antes de aplicarlo. */
export async function GET(request: Request) {
  const params = Object.fromEntries(new URL(request.url).searchParams);
  const total = await contarCatalogo(await inmobiliariaActual(), leerFiltros(params));
  return Response.json({ total });
}
