import { Suspense } from "react";
import Link from "next/link";
import {
  buscarCatalogo,
  inmobiliariaActual,
  listarZonas,
  obtenerInmobiliaria,
} from "@/datos/publico";
import { aQuery, hayFiltros, leerFiltros, POR_PAGINA, type Filtros as F } from "@/dominio/filtros";
import { ETIQUETA_OPERACION, type Operacion } from "@/dominio/estados";
import { enlaceWhatsApp } from "@/dominio/contacto";
import { TarjetaPropiedad } from "@/componentes/catalogo/TarjetaPropiedad";
import { Filtros } from "@/componentes/catalogo/Filtros";

/** HU-01, HU-02: catálogo con filtros en la URL y paginación de 24 (RF-010, RF-011). */
export default function Catalogo({ searchParams }: PageProps<"/">) {
  return (
    <Suspense fallback={<p className="p-4">Cargando propiedades…</p>}>
      <Contenido searchParams={searchParams} />
    </Suspense>
  );
}

async function Contenido({ searchParams }: Pick<PageProps<"/">, "searchParams">) {
  const f = leerFiltros(await searchParams);
  const id = await inmobiliariaActual();
  const [inm, zonas, { propiedades, total }] = await Promise.all([
    obtenerInmobiliaria(id),
    listarZonas(),
    buscarCatalogo(id, f),
  ]);
  const operaciones: Operacion[] = inm.permite_venta ? ["arriendo", "venta"] : ["arriendo"];
  const paginas = Math.max(1, Math.ceil(total / POR_PAGINA));

  return (
    <main className="flex flex-col gap-4">
      <h1 className="text-2xl font-semibold">
        Propiedades en {f.operacion === "venta" ? "venta" : "arriendo"}
      </h1>
      {operaciones.length > 1 && (
        <nav aria-label="Operación" className="flex gap-2">
          {operaciones.map((o) => (
            <Link
              key={o}
              href={`/${aQuery({ operacion: o })}`}
              aria-current={o === f.operacion ? "page" : undefined}
              className="rounded-full border px-4 py-2 font-medium aria-[current=page]:border-[var(--marca)] aria-[current=page]:bg-[var(--marca)] aria-[current=page]:text-white"
            >
              {ETIQUETA_OPERACION[o]}
            </Link>
          ))}
        </nav>
      )}
      <div className="grid gap-4 sm:grid-cols-[16rem_1fr]">
        <aside>
          <Filtros key={aQuery(f)} f={f} zonas={zonas} total={total} />
        </aside>
        <section aria-label="Resultados" className="flex flex-col gap-4">
          <p className="text-sm text-slate-600" role="status">
            {total} {total === 1 ? "propiedad" : "propiedades"}
          </p>
          {propiedades.length === 0 ? (
            <SinResultados f={f} whatsapp={inm.whatsapp} />
          ) : (
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {propiedades.map((p, i) => (
                <li key={p.codigo} data-testid="tarjeta">
                  <TarjetaPropiedad p={p} prioridad={i < 2} />
                </li>
              ))}
            </ul>
          )}
          {paginas > 1 && <Paginacion f={f} paginas={paginas} />}
        </section>
      </div>
    </main>
  );
}

/** CA-01.4 */
function SinResultados({ f, whatsapp }: { f: F; whatsapp: string }) {
  return (
    <div className="flex flex-col items-start gap-3 rounded-lg border bg-white p-4">
      <p>No encontramos propiedades con esos filtros.</p>
      <div className="flex flex-wrap gap-2">
        {hayFiltros(f) && (
          <Link
            href={`/${aQuery({ operacion: f.operacion })}`}
            className="rounded border px-3 py-2"
          >
            Limpiar filtros
          </Link>
        )}
        <a
          href={enlaceWhatsApp(
            whatsapp,
            "Hola, estoy buscando una propiedad y no encontré lo que necesito.",
          )}
          className="rounded bg-[#1f7a43] px-3 py-2 text-white"
          target="_blank"
          rel="noopener"
        >
          Escríbenos por WhatsApp
        </a>
      </div>
    </div>
  );
}

function Paginacion({ f, paginas }: { f: F; paginas: number }) {
  const ir = (n: number) => `/${aQuery({ ...f, pagina: n })}`;
  return (
    <nav aria-label="Páginas" className="flex items-center justify-center gap-3">
      {f.pagina > 1 && (
        <Link href={ir(f.pagina - 1)} className="rounded border bg-white px-3 py-2" rel="prev">
          ← Anterior
        </Link>
      )}
      <span className="text-sm">
        Página {f.pagina} de {paginas}
      </span>
      {f.pagina < paginas && (
        <Link href={ir(f.pagina + 1)} className="rounded border bg-white px-3 py-2" rel="next">
          Siguiente →
        </Link>
      )}
    </nav>
  );
}
