import { crearClienteServicio } from "@/lib/supabase/admin";
import { parsearMindicador } from "@/lib/uf";

/**
 * T-070 / RF-012: guarda el valor UF del día (y los días recientes que falten). Lo llama Vercel Cron a diario
 * con `Authorization: Bearer CRON_SECRET`. Si falla, rige el último valor conocido (uf_vigente).
 */
export async function GET(request: Request) {
  const secreto = process.env.CRON_SECRET;
  if (!secreto || request.headers.get("authorization") !== `Bearer ${secreto}`)
    return new Response("No autorizado", { status: 401 });

  const r = await fetch("https://mindicador.cl/api/uf", { cache: "no-store" });
  if (!r.ok) return Response.json({ error: `mindicador respondió ${r.status}` }, { status: 502 });
  const valores = parsearMindicador(await r.json()).slice(0, 31);
  if (!valores.length) return Response.json({ error: "sin valores" }, { status: 502 });

  const { error } = await crearClienteServicio().from("valores_uf").upsert(valores);
  if (error) return Response.json({ error: error.message }, { status: 500 });
  return Response.json({ guardados: valores.length, ultimo: valores[0] });
}
