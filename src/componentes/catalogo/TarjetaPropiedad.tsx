import Link from "next/link";
import type { TarjetaCatalogo } from "@/datos/publico";
import { ETIQUETA_ESTADO, ETIQUETA_OPERACION } from "@/dominio/estados";
import { formatearCLP, textoPrecio } from "@/dominio/precio";
import { rutaFicha } from "@/dominio/slug";
import { urlMedio } from "@/lib/medios";
import { EtiquetaEstado } from "./EtiquetaEstado";

const TIPO = { casa: "Casa", departamento: "Departamento" } as const;

/** CA-01.1: portada, operación, tipo, zona, precio doble, gastos comunes, dorm., baños, estac. y estado. */
export function TarjetaPropiedad({
  p,
  prioridad = false,
}: {
  p: TarjetaCatalogo;
  prioridad?: boolean;
}) {
  const precio = textoPrecio(p);
  const portada = urlMedio(p.portada);
  return (
    <article className="relative flex flex-col overflow-hidden rounded-lg border bg-white shadow-sm">
      <div className="relative aspect-[4/3] bg-slate-200">
        {portada && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={portada}
            alt=""
            width={600}
            height={450}
            loading={prioridad ? "eager" : "lazy"}
            fetchPriority={prioridad ? "high" : undefined}
            className="h-full w-full object-cover"
          />
        )}
        <EtiquetaEstado estado={p.estado} className="absolute top-2 left-2" />
      </div>
      <div className="flex flex-1 flex-col gap-1 p-3">
        <p className="text-xs tracking-wide text-slate-600 uppercase">
          {ETIQUETA_OPERACION[p.operacion]} · {TIPO[p.tipo]} · {p.sector ? `${p.sector}, ` : ""}
          {p.comuna}
        </p>
        <h2 className="font-semibold">
          <Link href={rutaFicha(p.codigo, p.slug)} className="after:absolute after:inset-0">
            {p.titulo}
          </Link>
        </h2>
        <p>
          <strong className="text-lg">{precio.oficial}</strong>
          {precio.referencia && <span className="text-slate-600"> · {precio.referencia}</span>}
        </p>
        {p.gastos_comunes ? (
          <p className="text-sm text-slate-600">Gastos comunes {formatearCLP(p.gastos_comunes)}</p>
        ) : null}
        <p className="mt-auto pt-1 text-sm text-slate-700">
          {p.dormitorios} dorm. · {p.banos} {p.banos === 1 ? "baño" : "baños"} ·{" "}
          {p.estacionamientos > 0 ? `${p.estacionamientos} estac.` : "Sin estac."}
        </p>
        <p className="sr-only">
          Código {p.codigo}. Estado: {ETIQUETA_ESTADO[p.estado]}
        </p>
      </div>
    </article>
  );
}
