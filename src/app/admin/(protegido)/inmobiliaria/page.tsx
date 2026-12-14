import { requerirAdmin } from "@/datos/sesion";
import { FormInmobiliaria } from "@/componentes/admin/FormInmobiliaria";

/** HU-16 */
export default async function Inmobiliaria() {
  const { supabase, inmobiliariaId } = await requerirAdmin();
  const { data } = await supabase
    .from("inmobiliarias")
    .select("id, nombre, whatsapp, email_contacto, dias_visible_cerrada, logo_path")
    .eq("id", inmobiliariaId)
    .single();
  if (!data) return null;
  return (
    <>
      <h1 className="mb-4 text-xl font-semibold">Datos de la inmobiliaria</h1>
      <FormInmobiliaria d={data} />
    </>
  );
}
