import { requerirAdmin } from "@/datos/sesion";
import { listarUbicaciones } from "@/datos/panel";
import { FormPropiedad } from "@/componentes/admin/FormPropiedad";

export default async function NuevaPropiedad() {
  const { supabase } = await requerirAdmin();
  return (
    <>
      <h1 className="mb-4 text-xl font-semibold">Nueva propiedad</h1>
      <FormPropiedad ubicaciones={await listarUbicaciones(supabase)} />
    </>
  );
}
