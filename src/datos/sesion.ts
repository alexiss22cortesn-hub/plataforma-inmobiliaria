import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { crearClienteServidor } from "@/lib/supabase/servidor";
import { HEADER_INMOBILIARIA } from "@/lib/inmobiliaria";

/**
 * Data Access Layer del panel (HU-10, RF-050): exige sesión válida (getUser, no getSession) y membresía.
 * Si el admin pertenece a varias inmobiliarias, usa la del dominio actual.
 */
export async function requerirAdmin() {
  const supabase = await crearClienteServidor();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");

  const { data: membresias } = await supabase.from("miembros").select("inmobiliaria_id");
  if (!membresias?.length) redirect("/admin/login?error=sin-acceso");

  const delDominio = (await headers()).get(HEADER_INMOBILIARIA);
  const inmobiliariaId =
    membresias.find((m) => m.inmobiliaria_id === delDominio)?.inmobiliaria_id ??
    membresias[0].inmobiliaria_id;
  return { supabase, user, inmobiliariaId };
}
