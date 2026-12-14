import Link from "next/link";
import { notFound } from "next/navigation";
import { requerirAdmin } from "@/datos/sesion";
import { listarUbicaciones, obtenerPropiedad } from "@/datos/panel";
import { ETIQUETA_ESTADO, type Estado } from "@/dominio/estados";
import { formatearFecha } from "@/dominio/precio";
import { FormPropiedad } from "@/componentes/admin/FormPropiedad";
import { BotonPublicar } from "@/componentes/admin/BotonPublicar";
import { cambiarEstado } from "@/acciones/propiedades";
import { SelectorEstado } from "@/componentes/admin/SelectorEstado";

const hora = new Intl.DateTimeFormat("es-CL", { timeStyle: "short", timeZone: "America/Santiago" });

export default async function EditarPropiedad({
  params,
  searchParams,
}: PageProps<"/admin/propiedades/[id]">) {
  const { id } = await params;
  const { guardada } = (await searchParams) as { guardada?: string };
  const { supabase, inmobiliariaId } = await requerirAdmin();
  const p = await obtenerPropiedad(supabase, inmobiliariaId, id);
  if (!p) notFound();
  const { privado, historial, faltantes, ...datos } = p;
  const valores = {
    ...datos,
    ...privado,
    id: datos.id,
    requiere_aval: datos.requiere_aval == null ? undefined : datos.requiere_aval ? "si" : "no",
  };

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-xl font-semibold">
        <span className="text-slate-500">#{p.codigo}</span> {p.titulo}
      </h1>
      <nav className="flex gap-4 text-sm">
        <Link href={`/admin/propiedades/${p.id}/recorrido`} className="underline">
          Fotos y recorrido
        </Link>
        <Link href={`/admin/propiedades/${p.id}/vista-previa`} className="underline">
          Vista previa
        </Link>
      </nav>
      {guardada && (
        <p role="status" className="rounded bg-green-50 p-2 text-green-800">
          Cambios guardados.
        </p>
      )}

      <section className="rounded border bg-white p-4">
        <h2 className="mb-2 font-semibold">Publicación</h2>
        <BotonPublicar id={p.id} publicada={p.publicada} faltantes={faltantes} />
      </section>

      <section className="flex flex-col gap-3 rounded border bg-white p-4">
        <h2 className="font-semibold">Estado</h2>
        <SelectorEstado id={p.id} operacion={p.operacion} estado={p.estado as Estado} />
        {p.estado === "disponible" && (
          <form action={cambiarEstado} className="flex flex-wrap items-end gap-2 text-sm">
            <input type="hidden" name="id" value={p.id} />
            <input type="hidden" name="operacion" value={p.operacion} />
            <input type="hidden" name="estado" value="disponible" />
            <label className="flex flex-col gap-1">
              Disponible desde (CA-13.4)
              <input
                type="date"
                name="disponible_desde"
                defaultValue={p.disponible_desde ?? ""}
                className="rounded border px-2 py-1"
              />
            </label>
            <button className="rounded border px-3 py-1">Actualizar</button>
          </form>
        )}
        <h3 className="text-sm font-semibold">Historial</h3>
        <ol className="text-sm text-slate-700" data-testid="historial">
          {historial.map((e) => (
            <li key={e.id}>
              {formatearFecha(e.creado_en)} {hora.format(new Date(e.creado_en))} ·{" "}
              {e.estado_anterior ? `${ETIQUETA_ESTADO[e.estado_anterior]} → ` : "Creada como "}
              {ETIQUETA_ESTADO[e.estado_nuevo]}
              {e.correo && ` · ${e.correo}`}
            </li>
          ))}
        </ol>
      </section>

      <section>
        <h2 className="mb-2 font-semibold">Ficha</h2>
        <FormPropiedad valores={valores} ubicaciones={await listarUbicaciones(supabase)} />
      </section>
    </div>
  );
}
