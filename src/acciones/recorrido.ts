"use server";
import { updateTag } from "next/cache";
import { requerirAdmin } from "@/datos/sesion";
import { ambientesEstandar, type TipoAmbiente } from "@/dominio/ambientes";

// Acciones del editor de fotos y recorrido (HU-12). RLS limita todo a la inmobiliaria del admin;
// además se filtra por inmobiliaria_id para no tocar filas públicas de otras.

async function contexto(propiedadId: string) {
  const { supabase, inmobiliariaId } = await requerirAdmin();
  const { data: p } = await supabase
    .from("propiedades")
    .select("id, codigo, dormitorios, banos, patio, portada_medio_id")
    .eq("id", propiedadId)
    .eq("inmobiliaria_id", inmobiliariaId)
    .single();
  if (!p) throw new Error("Propiedad no encontrada");
  const invalidar = () => {
    updateTag(`inmobiliaria:${inmobiliariaId}`);
    updateTag(`propiedad:${p.codigo}`);
  };
  return { supabase, inmobiliariaId, p, invalidar };
}

/** Reordena una lista moviendo `id` una posición (-1 arriba, +1 abajo) y devuelve el nuevo orden. */
function mover<T extends { id: string }>(lista: T[], id: string, dir: -1 | 1): T[] {
  const i = lista.findIndex((x) => x.id === id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= lista.length) return lista;
  const copia = [...lista];
  [copia[i], copia[j]] = [copia[j], copia[i]];
  return copia;
}

export type MedioSubido = {
  tipo: "foto" | "panoramica";
  path: string;
  path_miniatura: string | null;
  ancho: number;
  alto: number;
  ambiente_id?: string | null;
};

/** CA-12.1: registra los archivos ya subidos al storage. La primera foto queda de portada si no hay. */
export async function registrarMedios(propiedadId: string, medios: MedioSubido[]) {
  const { supabase, inmobiliariaId, p, invalidar } = await contexto(propiedadId);
  const prefijo = `${inmobiliariaId}/${propiedadId}/`;
  if (
    medios.some(
      (m) =>
        !m.path.startsWith(prefijo) || (m.path_miniatura && !m.path_miniatura.startsWith(prefijo)),
    )
  ) {
    throw new Error("Ruta de archivo inválida");
  }
  if (medios.some((m) => m.tipo === "panoramica")) {
    // una panorámica por ambiente: la nueva reemplaza a la anterior
    const ambientes = medios.filter((m) => m.tipo === "panoramica").map((m) => m.ambiente_id!);
    const { data } = await supabase
      .from("medios")
      .select(COLUMNAS)
      .eq("propiedad_id", propiedadId)
      .eq("tipo", "panoramica")
      .in("ambiente_id", ambientes);
    await borrarMedios(supabase, data);
  }
  const { data: insertados } = await supabase
    .from("medios")
    .insert(
      medios.map((m, i) => ({
        ...m,
        inmobiliaria_id: inmobiliariaId,
        propiedad_id: propiedadId,
        orden: 1000 + i,
      })),
    )
    .select("id, tipo");
  const primeraFoto = insertados?.find((m) => m.tipo === "foto");
  if (!p.portada_medio_id && primeraFoto) {
    await supabase
      .from("propiedades")
      .update({ portada_medio_id: primeraFoto.id })
      .eq("id", propiedadId);
  }
  invalidar();
}

type Supa = Awaited<ReturnType<typeof requerirAdmin>>["supabase"];
type Fila = { id: string; path: string; path_miniatura: string | null };

/** Borra filas de medios y sus archivos del storage. */
async function borrarMedios(supabase: Supa, filas: Fila[] | null): Promise<string | null> {
  if (!filas?.length) return null;
  const { error } = await supabase
    .from("medios")
    .delete()
    .in(
      "id",
      filas.map((f) => f.id),
    );
  // CA-11.7: la base impide dejar una propiedad publicada con menos de 3 fotos
  if (error) return error.hint === "minimo_fotos" ? error.message : "No se pudo eliminar.";
  await supabase.storage
    .from("medios")
    .remove(filas.flatMap((f) => (f.path_miniatura ? [f.path, f.path_miniatura] : [f.path])));
  return null;
}

const COLUMNAS = "id, path, path_miniatura";

export async function eliminarMedio(propiedadId: string, medioId: string) {
  const { supabase, invalidar } = await contexto(propiedadId);
  const { data } = await supabase
    .from("medios")
    .select(COLUMNAS)
    .eq("id", medioId)
    .eq("propiedad_id", propiedadId);
  const error = await borrarMedios(supabase, data);
  invalidar();
  return { error };
}

/** CA-12.2: asignar una foto a un ambiente (o dejarla sin ambiente). Queda al final del ambiente. */
export async function asignarFoto(propiedadId: string, medioId: string, ambienteId: string | null) {
  const { supabase, invalidar } = await contexto(propiedadId);
  await supabase
    .from("medios")
    .update({ ambiente_id: ambienteId, orden: 1000 })
    .eq("id", medioId)
    .eq("propiedad_id", propiedadId);
  invalidar();
}

/** CA-12.2: ordenar fotos dentro de su ambiente. */
export async function moverFoto(propiedadId: string, medioId: string, dir: -1 | 1) {
  const { supabase, invalidar } = await contexto(propiedadId);
  const { data: m } = await supabase
    .from("medios")
    .select("ambiente_id")
    .eq("id", medioId)
    .single();
  if (!m) return;
  let q = supabase.from("medios").select("id").eq("propiedad_id", propiedadId).eq("tipo", "foto");
  q = m.ambiente_id ? q.eq("ambiente_id", m.ambiente_id) : q.is("ambiente_id", null);
  const { data: hermanos } = await q.order("orden").order("creado_en");
  const nuevo = mover(hermanos ?? [], medioId, dir);
  await Promise.all(
    nuevo.map((h, i) => supabase.from("medios").update({ orden: i }).eq("id", h.id)),
  );
  invalidar();
}

export async function elegirPortada(propiedadId: string, medioId: string) {
  const { supabase, invalidar } = await contexto(propiedadId);
  await supabase.from("propiedades").update({ portada_medio_id: medioId }).eq("id", propiedadId);
  invalidar();
}

/** CA-12.3: crea los ambientes estándar según dormitorios y baños. */
export async function crearAmbientesEstandar(propiedadId: string) {
  const { supabase, inmobiliariaId, p, invalidar } = await contexto(propiedadId);
  const { count } = await supabase
    .from("ambientes")
    .select("id", { count: "exact", head: true })
    .eq("propiedad_id", propiedadId);
  if (count) return;
  await supabase.from("ambientes").insert(
    ambientesEstandar(p.dormitorios, p.banos, p.patio).map((a) => ({
      ...a,
      inmobiliaria_id: inmobiliariaId,
      propiedad_id: propiedadId,
    })),
  );
  invalidar();
}

export async function agregarAmbiente(propiedadId: string, tipo: TipoAmbiente, nombre: string) {
  const { supabase, inmobiliariaId, invalidar } = await contexto(propiedadId);
  const limpio = nombre.trim().slice(0, 60);
  if (!limpio) return;
  const { count } = await supabase
    .from("ambientes")
    .select("id", { count: "exact", head: true })
    .eq("propiedad_id", propiedadId);
  await supabase.from("ambientes").insert({
    inmobiliaria_id: inmobiliariaId,
    propiedad_id: propiedadId,
    tipo,
    nombre: limpio,
    orden: (count ?? 0) + 1,
  });
  invalidar();
}

export async function renombrarAmbiente(propiedadId: string, ambienteId: string, nombre: string) {
  const { supabase, invalidar } = await contexto(propiedadId);
  const limpio = nombre.trim().slice(0, 60);
  if (!limpio) return;
  await supabase
    .from("ambientes")
    .update({ nombre: limpio })
    .eq("id", ambienteId)
    .eq("propiedad_id", propiedadId);
  invalidar();
}

export async function moverAmbiente(propiedadId: string, ambienteId: string, dir: -1 | 1) {
  const { supabase, invalidar } = await contexto(propiedadId);
  const { data } = await supabase
    .from("ambientes")
    .select("id")
    .eq("propiedad_id", propiedadId)
    .order("orden");
  const nuevo = mover(data ?? [], ambienteId, dir);
  await Promise.all(
    nuevo.map((a, i) =>
      supabase
        .from("ambientes")
        .update({ orden: i + 1 })
        .eq("id", a.id),
    ),
  );
  invalidar();
}

/** Las fotos del ambiente eliminado quedan sin asignar (FK on delete set null); su panorámica se borra. */
export async function eliminarAmbiente(propiedadId: string, ambienteId: string) {
  const { supabase, invalidar } = await contexto(propiedadId);
  const { data } = await supabase
    .from("medios")
    .select(COLUMNAS)
    .eq("ambiente_id", ambienteId)
    .eq("propiedad_id", propiedadId)
    .eq("tipo", "panoramica");
  await borrarMedios(supabase, data);
  await supabase.from("ambientes").delete().eq("id", ambienteId).eq("propiedad_id", propiedadId);
  invalidar();
}

/** CA-12.4: plano (imagen ya subida) o null para quitarlo. */
export async function guardarPlano(propiedadId: string, path: string | null) {
  const { supabase, inmobiliariaId, invalidar } = await contexto(propiedadId);
  if (path && !path.startsWith(`${inmobiliariaId}/${propiedadId}/`))
    throw new Error("Ruta de archivo inválida");
  const { data: actual } = await supabase
    .from("propiedades")
    .select("plano_path")
    .eq("id", propiedadId)
    .single();
  await supabase.from("propiedades").update({ plano_path: path }).eq("id", propiedadId);
  if (actual?.plano_path && actual.plano_path !== path)
    await supabase.storage.from("medios").remove([actual.plano_path]);
  invalidar();
}

/** CA-12.4: ubicar un ambiente con un toque; posición en % del plano. */
export async function ubicarAmbiente(
  propiedadId: string,
  ambienteId: string,
  x: number,
  y: number,
) {
  const { supabase, invalidar } = await contexto(propiedadId);
  const pct = (n: number) => Math.round(Math.min(100, Math.max(0, n)) * 100) / 100;
  await supabase
    .from("ambientes")
    .update({ pos_x: pct(x), pos_y: pct(y) })
    .eq("id", ambienteId)
    .eq("propiedad_id", propiedadId);
  invalidar();
}
