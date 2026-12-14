import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/tipos";
import type { Estado } from "@/dominio/estados";

type Cliente = SupabaseClient<Database>;

/** HU-15: lista del panel con portada, estado, publicada y consultas sin atender. */
export async function listarPropiedades(
  supabase: Cliente,
  inmobiliariaId: string,
  f: { q?: string; estado?: string },
) {
  let consulta = supabase
    .from("propiedades")
    .select(
      "id, codigo, titulo, operacion, estado, publicada, portada:medios!portada_fk(path_miniatura), consultas(count)",
    )
    .eq("inmobiliaria_id", inmobiliariaId)
    .eq("consultas.atendida", false)
    .order("codigo", { ascending: false });
  if (f.estado) consulta = consulta.eq("estado", f.estado as Estado);
  const q = f.q?.trim();
  if (q)
    consulta = /^\d+$/.test(q)
      ? consulta.eq("codigo", Number(q))
      : consulta.ilike("titulo", `%${q.replace(/[%_]/g, "")}%`);
  const { data, error } = await consulta;
  if (error) throw error;
  return data.map(({ consultas, ...p }) => ({ ...p, sinAtender: consultas[0]?.count ?? 0 }));
}

/** Solo propiedades de la inmobiliaria del admin: las publicadas de otras también son legibles por RLS. */
export async function obtenerPropiedad(supabase: Cliente, inmobiliariaId: string, id: string) {
  const { data } = await supabase
    .from("propiedades")
    .select("*, privado:propiedades_privado(*)")
    .eq("id", id)
    .eq("inmobiliaria_id", inmobiliariaId)
    .maybeSingle();
  if (!data) return null;
  const [{ data: faltantes }, { data: historial }] = await Promise.all([
    supabase.rpc("faltantes_para_publicar", { p_id: id }),
    supabase.rpc("historial_estado", { p_id: id }),
  ]);
  return { ...data, faltantes: faltantes ?? [], historial: historial ?? [] };
}

export async function listarUbicaciones(supabase: Cliente) {
  const [{ data: comunas }, { data: sectores }] = await Promise.all([
    supabase.from("comunas").select("id, nombre").order("nombre"),
    supabase.from("sectores").select("id, comuna_id, nombre").order("nombre"),
  ]);
  return { comunas: comunas ?? [], sectores: sectores ?? [] };
}

/** HU-14 / CA-14.1: consultas, las no atendidas primero, con su propiedad. */
export async function listarConsultas(supabase: Cliente, inmobiliariaId: string) {
  const { data, error } = await supabase
    .from("consultas")
    .select(
      "id, nombre, telefono, email, mensaje, atendida, atendida_en, creado_en, propiedad:propiedades(id, codigo, titulo)",
    )
    .eq("inmobiliaria_id", inmobiliariaId)
    .order("atendida")
    .order("creado_en", { ascending: false })
    .limit(500);
  if (error) throw error;
  return data;
}

/** CA-14.4: número de consultas sin atender. */
export async function contarSinAtender(supabase: Cliente, inmobiliariaId: string) {
  const { count } = await supabase
    .from("consultas")
    .select("id", { count: "exact", head: true })
    .eq("inmobiliaria_id", inmobiliariaId)
    .eq("atendida", false);
  return count ?? 0;
}
