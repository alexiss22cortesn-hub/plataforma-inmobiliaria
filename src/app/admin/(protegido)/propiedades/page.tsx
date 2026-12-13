import Link from "next/link";
import { requerirAdmin } from "@/datos/sesion";
import { listarPropiedades } from "@/datos/panel";
import { ETIQUETA_ESTADO, type Estado } from "@/dominio/estados";
import { urlMedio } from "@/lib/medios";
import { SelectorEstado } from "@/componentes/admin/SelectorEstado";

/** HU-15: lista con búsqueda por código o texto y filtro por estado. */
export default async function Propiedades({ searchParams }: PageProps<"/admin/propiedades">) {
  const { q, estado } = (await searchParams) as { q?: string; estado?: string };
  const { supabase, inmobiliariaId } = await requerirAdmin();
  const lista = await listarPropiedades(supabase, inmobiliariaId, { q, estado });

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <h1 className="mr-auto text-xl font-semibold">Propiedades</h1>
        <Link href="/admin/propiedades/nueva" className="rounded bg-slate-900 px-3 py-2 text-white">
          Nueva propiedad
        </Link>
      </div>
      <form className="mb-4 flex flex-wrap gap-2" role="search">
        <input
          name="q"
          defaultValue={q}
          placeholder="Código o texto"
          aria-label="Buscar"
          className="flex-1 rounded border px-3 py-2"
        />
        <select
          name="estado"
          defaultValue={estado ?? ""}
          aria-label="Filtrar por estado"
          className="rounded border bg-white px-2"
        >
          <option value="">Todos los estados</option>
          {Object.entries(ETIQUETA_ESTADO).map(([v, t]) => (
            <option key={v} value={v}>
              {t}
            </option>
          ))}
        </select>
        <button className="rounded border bg-white px-3 py-2">Buscar</button>
      </form>
      {lista.length === 0 ? (
        <p className="text-slate-600">No hay propiedades con esos filtros.</p>
      ) : (
        <ul className="divide-y rounded border bg-white">
          {lista.map((p) => {
            const portada = urlMedio(p.portada?.path_miniatura);
            return (
              <li
                key={p.id}
                className="flex flex-wrap items-center gap-3 p-3"
                data-codigo={p.codigo}
              >
                {portada ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={portada}
                    alt=""
                    width={64}
                    height={48}
                    className="h-12 w-16 rounded object-cover"
                  />
                ) : (
                  <div className="h-12 w-16 rounded bg-slate-200" aria-hidden />
                )}
                <Link href={`/admin/propiedades/${p.id}`} className="min-w-40 flex-1">
                  <span className="text-sm text-slate-500">#{p.codigo}</span> {p.titulo}
                  <span className="block text-xs text-slate-500">
                    {p.publicada ? "Publicada" : "Borrador"}
                    {p.sinAtender > 0 && ` · ${p.sinAtender} consultas sin atender`}
                  </span>
                </Link>
                <SelectorEstado
                  id={p.id}
                  operacion={p.operacion}
                  estado={p.estado as Estado}
                  etiqueta={`Estado de #${p.codigo}`}
                />
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
