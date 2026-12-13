"use server";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requerirAdmin } from "@/datos/sesion";
import { esquemaPropiedad, esquemaPropiedadPrivado } from "@/dominio/esquemas";
import { estadoValido, type Estado, type Operacion } from "@/dominio/estados";
import { slugPropiedad } from "@/dominio/slug";

export type EstadoGuardar =
  | { error?: string; errores?: Record<string, string[]>; valores?: Record<string, string> }
  | undefined;

/** RF-031: lo público se actualiza al instante tras cada acción del panel. */
function invalidar(inmobiliariaId: string, codigo: number) {
  updateTag(`inmobiliaria:${inmobiliariaId}`);
  updateTag(`propiedad:${codigo}`);
}

/** HU-11: crear (queda borrador, CA-11.2) o editar. Propiedad y privado en una transacción. */
export async function guardarPropiedad(_: EstadoGuardar, form: FormData): Promise<EstadoGuardar> {
  const { supabase, inmobiliariaId } = await requerirAdmin();
  const entrada = Object.fromEntries(form) as Record<string, string>;
  const datos = esquemaPropiedad.safeParse(entrada);
  const privado = esquemaPropiedadPrivado.safeParse(entrada);
  if (!datos.success || !privado.success) {
    return {
      error: "Revisa los campos marcados",
      valores: entrada,
      errores: {
        ...(datos.error ? datos.error.flatten().fieldErrors : {}),
        ...(privado.error ? privado.error.flatten().fieldErrors : {}),
      },
    };
  }

  const d = datos.data;
  const lugar = d.sector_id
    ? (await supabase.from("sectores").select("nombre").eq("id", d.sector_id).single()).data?.nombre
    : (await supabase.from("comunas").select("nombre").eq("id", d.comuna_id).single()).data?.nombre;
  const id = form.get("id") ? String(form.get("id")) : undefined;

  const { data, error } = await supabase
    .rpc("guardar_propiedad", {
      datos: {
        // en edición, los opcionales vacíos se guardan como null (borrar un valor)
        ...Object.fromEntries(
          Object.keys(esquemaPropiedad.shape).map((k) => [k, d[k as keyof typeof d] ?? null]),
        ),
        id,
        inmobiliaria_id: inmobiliariaId,
        slug: slugPropiedad({
          tipo: d.tipo,
          dormitorios: d.dormitorios,
          banos: d.banos,
          lugar: lugar ?? "",
        }),
      },
      privado: { ...privado.data, notas_internas: privado.data.notas_internas ?? null },
    })
    .single();
  if (error || !data) return { error: "No se pudo guardar. Intenta de nuevo.", valores: entrada };

  invalidar(inmobiliariaId, data.codigo);
  redirect(`/admin/propiedades/${data.id}?guardada=1`);
}

/** CA-11.2 a CA-11.4: publicar valida mínimos en la base; despublicar no pierde datos. */
export async function cambiarPublicacion(
  id: string,
  publicar: boolean,
): Promise<{ error?: string }> {
  const { supabase, inmobiliariaId } = await requerirAdmin();
  const { data, error } = await supabase
    .from("propiedades")
    .update({ publicada: publicar })
    .eq("id", id)
    .eq("inmobiliaria_id", inmobiliariaId)
    .select("codigo")
    .single();
  if (error)
    return {
      error: error.message.startsWith("No se puede publicar")
        ? error.message
        : "No se pudo cambiar",
    };
  invalidar(inmobiliariaId, data.codigo);
  return {};
}

/** HU-13: cambio de estado; el historial lo registra el trigger (RF-032). */
export async function cambiarEstado(form: FormData): Promise<void> {
  const { supabase, inmobiliariaId } = await requerirAdmin();
  const id = String(form.get("id"));
  const estado = String(form.get("estado")) as Estado;
  const operacion = String(form.get("operacion")) as Operacion;
  if (!estadoValido(operacion, estado)) return;
  const desde = form.get("disponible_desde");
  const cambios =
    estado === "disponible" && desde ? { estado, disponible_desde: String(desde) } : { estado };
  const { data } = await supabase
    .from("propiedades")
    .update(cambios)
    .eq("id", id)
    .eq("inmobiliaria_id", inmobiliariaId)
    .select("codigo")
    .single();
  if (data) invalidar(inmobiliariaId, data.codigo);
}
