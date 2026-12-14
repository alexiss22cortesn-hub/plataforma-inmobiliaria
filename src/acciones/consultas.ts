"use server";
import { revalidatePath } from "next/cache";
import { requerirAdmin } from "@/datos/sesion";

// HU-14 / RF-051: atender, deshacer y eliminar consultas. RLS + filtro por inmobiliaria.

/** CA-14.3: marca como atendida (registra quién y cuándo) o lo deshace. */
export async function marcarAtendida(id: string, atendida: boolean) {
  const { supabase, inmobiliariaId, user } = await requerirAdmin();
  await supabase
    .from("consultas")
    .update(
      atendida
        ? { atendida: true, atendida_por: user.id, atendida_en: new Date().toISOString() }
        : { atendida: false, atendida_por: null, atendida_en: null },
    )
    .eq("id", id)
    .eq("inmobiliaria_id", inmobiliariaId);
  revalidatePath("/admin", "layout");
}

/** CA-14.5: derecho de supresión del cliente. */
export async function eliminarConsulta(id: string) {
  const { supabase, inmobiliariaId } = await requerirAdmin();
  await supabase.from("consultas").delete().eq("id", id).eq("inmobiliaria_id", inmobiliariaId);
  revalidatePath("/admin", "layout");
}
