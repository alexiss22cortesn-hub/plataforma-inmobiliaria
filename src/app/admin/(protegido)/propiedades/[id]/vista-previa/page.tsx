import Link from "next/link";
import { notFound } from "next/navigation";
import { requerirAdmin } from "@/datos/sesion";
import { aRecorrido, obtenerRecorridoPanel } from "@/datos/recorrido";
import { Recorrido } from "@/componentes/recorrido/Recorrido";

/** CA-12.7: el recorrido tal como lo verá el cliente, antes de publicar. */
export default async function VistaPrevia({
  params,
}: PageProps<"/admin/propiedades/[id]/vista-previa">) {
  const { id } = await params;
  const { supabase, inmobiliariaId } = await requerirAdmin();
  const d = await obtenerRecorridoPanel(supabase, inmobiliariaId, id);
  if (!d) notFound();
  const datos = aRecorrido(d);
  return (
    <div className="flex flex-col gap-4">
      <p className="rounded bg-amber-50 p-2 text-sm text-amber-900">
        Vista previa de #{d.codigo}.{" "}
        <Link href={`/admin/propiedades/${id}/recorrido`} className="underline">
          Volver al editor
        </Link>
      </p>
      {datos.ambientes.length || datos.video ? (
        <Recorrido datos={datos} />
      ) : (
        <p>Aún no hay fotos asignadas a ambientes ni video.</p>
      )}
    </div>
  );
}
