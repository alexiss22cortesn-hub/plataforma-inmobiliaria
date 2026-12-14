"use server";
import { updateTag } from "next/cache";
import { requerirAdmin } from "@/datos/sesion";
import { esquemaInmobiliaria } from "@/dominio/esquemas";

export type EstadoInmobiliaria =
  | {
      ok?: boolean;
      error?: string;
      errores?: Record<string, string[]>;
      valores?: Record<string, string>;
    }
  | undefined;

/** HU-16 / CA-16.1: datos de la inmobiliaria. Solo las columnas que el admin puede editar (grant por columna). */
export async function guardarInmobiliaria(
  _: EstadoInmobiliaria,
  form: FormData,
): Promise<EstadoInmobiliaria> {
  const { supabase, inmobiliariaId } = await requerirAdmin();
  const valores = Object.fromEntries(form) as Record<string, string>;
  const d = esquemaInmobiliaria.safeParse(valores);
  if (!d.success)
    return { error: "Revisa los campos marcados", errores: d.error.flatten().fieldErrors, valores };
  const { error } = await supabase
    .from("inmobiliarias")
    .update({ ...d.data, email_contacto: d.data.email_contacto ?? null })
    .eq("id", inmobiliariaId);
  if (error) return { error: "No se pudo guardar.", valores };
  updateTag(`inmobiliaria:${inmobiliariaId}`);
  return { ok: true, valores };
}

/** CA-16.1: logo (subido al storage desde el navegador). */
export async function guardarLogo(path: string | null) {
  const { supabase, inmobiliariaId } = await requerirAdmin();
  if (path && !path.startsWith(`${inmobiliariaId}/`)) return;
  await supabase.from("inmobiliarias").update({ logo_path: path }).eq("id", inmobiliariaId);
  updateTag(`inmobiliaria:${inmobiliariaId}`);
}
