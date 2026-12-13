import Link from "next/link";
import { notFound } from "next/navigation";
import { requerirAdmin } from "@/datos/sesion";
import { obtenerRecorridoPanel } from "@/datos/recorrido";
import { EditorRecorrido } from "@/componentes/admin/EditorRecorrido";

export default async function PaginaRecorrido({
  params,
}: PageProps<"/admin/propiedades/[id]/recorrido">) {
  const { id } = await params;
  const { supabase, inmobiliariaId } = await requerirAdmin();
  const d = await obtenerRecorridoPanel(supabase, inmobiliariaId, id);
  if (!d) notFound();
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="mr-auto text-xl font-semibold">
          <span className="text-slate-500">#{d.codigo}</span> Fotos y recorrido
        </h1>
        <Link href={`/admin/propiedades/${id}`} className="underline">
          Ficha
        </Link>
        <Link href={`/admin/propiedades/${id}/vista-previa`} className="underline">
          Vista previa
        </Link>
      </div>
      <EditorRecorrido
        propiedadId={id}
        carpeta={`${inmobiliariaId}/${id}`}
        portadaId={d.portada_medio_id}
        plano={d.plano_path}
        ambientes={d.ambientes.map((a) => ({
          ...a,
          pos_x: a.pos_x == null ? null : Number(a.pos_x),
          pos_y: a.pos_y == null ? null : Number(a.pos_y),
        }))}
        medios={d.medios}
      />
    </div>
  );
}
