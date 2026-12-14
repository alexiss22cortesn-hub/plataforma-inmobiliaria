import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import {
  inmobiliariaActual,
  obtenerFicha,
  obtenerInmobiliaria,
  origenActual,
  sugerencias,
  type Ficha,
} from "@/datos/publico";
import { esCerrado, ETIQUETA_OPERACION } from "@/dominio/estados";
import { textoPrecio, textoValorUF } from "@/dominio/precio";
import { parsearSlugFicha, rutaFicha } from "@/dominio/slug";
import { mensajePropiedad } from "@/dominio/contacto";
import { urlMedio } from "@/lib/medios";
import { EtiquetaEstado } from "@/componentes/catalogo/EtiquetaEstado";
import { TarjetaPropiedad } from "@/componentes/catalogo/TarjetaPropiedad";
import { DatosFicha } from "@/componentes/ficha/DatosFicha";
import { MapaAproximado } from "@/componentes/ficha/MapaAproximado";
import { BotonWhatsApp } from "@/componentes/ficha/BotonWhatsApp";
import { FormularioConsulta } from "@/componentes/ficha/FormularioConsulta";
import { Recorrido } from "@/componentes/recorrido/Recorrido";

type Props = PageProps<"/propiedades/[slug]">;
const TIPO = { casa: "Casa", departamento: "Departamento" } as const;

/** Lee la ficha y aplica la redirección del slug (el código es lo que identifica, plan §5.2). */
async function cargar(params: Props["params"]) {
  const ruta = parsearSlugFicha((await params).slug);
  if (!ruta) notFound();
  const id = await inmobiliariaActual();
  const p = await obtenerFicha(id, ruta.codigo);
  if (p && p.slug !== ruta.slug) permanentRedirect(rutaFicha(p.codigo, p.slug));
  return { id, codigo: ruta.codigo, p };
}

/** CA-03.3 / RF-020: título y foto para previsualizar al compartir. */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { p } = await cargar(params);
  if (!p) return { title: "Propiedad no disponible", robots: { index: false } };
  const precio = textoPrecio(p).oficial;
  const lugar = [p.sector, p.comuna].filter(Boolean).join(", ");
  const titulo = `${TIPO[p.tipo]} ${p.dormitorios}D${p.banos}B en ${lugar} · ${precio}`;
  const portada = urlMedio(p.portada);
  const url = `${await origenActual()}${rutaFicha(p.codigo, p.slug)}`;
  const descripcion = `${ETIQUETA_OPERACION[p.operacion]}: ${p.titulo}. ${p.dormitorios} dormitorios, ${p.banos} baños. Código ${p.codigo}.`;
  return {
    title: titulo,
    description: descripcion,
    alternates: { canonical: url },
    openGraph: {
      title: titulo,
      description: descripcion,
      url,
      type: "website",
      locale: "es_CL",
      images: portada ? [{ url: portada, width: 600, height: 450 }] : [],
    },
  };
}

export default function PaginaFicha({ params }: Props) {
  return (
    <Suspense fallback={<p className="p-4">Cargando propiedad…</p>}>
      <Contenido params={params} />
    </Suspense>
  );
}

async function Contenido({ params }: Pick<Props, "params">) {
  const { id, codigo, p } = await cargar(params);
  if (!p) return <NoDisponible inmobiliariaId={id} codigo={codigo} />;
  const [inm, origen] = await Promise.all([obtenerInmobiliaria(id), origenActual()]);
  const precio = textoPrecio(p);
  const url = `${origen}${rutaFicha(p.codigo, p.slug)}`;
  const portada = urlMedio(p.portada);
  const portadaGrande = urlMedio(p.portada_grande);
  const lugar = [p.sector, p.comuna].filter(Boolean).join(", ");

  return (
    <main className="flex flex-col gap-6 pb-20 sm:pb-0">
      <script
        type="application/ld+json"
        // T-056: datos estructurados (el contenido viene de la base; se escapa "<" para no cerrar el script)
        dangerouslySetInnerHTML={{ __html: jsonLd(p, url, portada).replace(/</g, "\\u003c") }}
      />
      {p.estado !== "disponible" && p.estado !== "proximamente" && (
        <p
          className="rounded-lg bg-slate-900 p-3 text-center font-semibold text-white"
          data-testid="aviso-estado"
        >
          {esCerrado(p.estado)
            ? `Esta propiedad ya fue ${p.estado === "vendida" ? "vendida" : "arrendada"}.`
            : "Esta propiedad está reservada."}
        </p>
      )}
      <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
        <div className="flex flex-col gap-6">
          {portadaGrande && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={portadaGrande}
              alt={`Foto principal: ${p.titulo}`}
              width={1200}
              height={900}
              fetchPriority="high"
              className="aspect-[4/3] w-full rounded-lg bg-slate-200 object-cover"
            />
          )}
          <header className="flex flex-col gap-2">
            <p className="flex flex-wrap items-center gap-2 text-sm text-slate-600">
              <EtiquetaEstado estado={p.estado} />
              {ETIQUETA_OPERACION[p.operacion]} · {TIPO[p.tipo]} · {lugar} · Código {p.codigo}
            </p>
            <h1 className="text-2xl font-semibold">{p.titulo}</h1>
            <p>
              <strong className="text-2xl">{precio.oficial}</strong>
              {precio.referencia && (
                <span className="text-lg text-slate-600"> · {precio.referencia}</span>
              )}
            </p>
            {p.fecha_uf && p.valor_uf && (
              <p className="text-sm text-slate-600">{textoValorUF(p.fecha_uf, p.valor_uf)}</p>
            )}
          </header>
          {p.descripcion && (
            <section>
              <h2 className="mb-2 text-lg font-semibold">Descripción</h2>
              <p className="whitespace-pre-line">{p.descripcion}</p>
            </section>
          )}
          <DatosFicha p={p} />
          <Recorrido datos={p.recorrido} />
          <section aria-labelledby="titulo-ubicacion">
            <h2 id="titulo-ubicacion" className="mb-2 text-lg font-semibold">
              Ubicación aproximada
            </h2>
            <p className="mb-2 text-sm text-slate-600">
              {lugar}. Por seguridad mostramos una zona de unos 300 m; la dirección exacta se
              entrega al coordinar la visita.
            </p>
            <MapaAproximado lat={p.lat_aprox} lng={p.lng_aprox} />
          </section>
        </div>
        <aside className="flex flex-col gap-4 lg:sticky lg:top-4 lg:self-start">
          <BotonWhatsApp
            numero={inm.whatsapp}
            mensaje={mensajePropiedad(p.codigo, url)}
            codigo={p.codigo}
          />
          <FormularioConsulta codigo={p.codigo} />
        </aside>
      </div>
    </main>
  );
}

/** CA-03.5: mensaje amable y propiedades parecidas en vez de un error. */
async function NoDisponible({
  inmobiliariaId,
  codigo,
}: {
  inmobiliariaId: string;
  codigo: number;
}) {
  const parecidas = await sugerencias(inmobiliariaId, codigo);
  return (
    <main className="flex flex-col gap-4">
      <meta name="robots" content="noindex" />
      <h1 className="text-2xl font-semibold">Esta propiedad ya no está disponible</h1>
      <p>
        Puede que ya se haya arrendado o vendido.{" "}
        <Link href="/" className="underline">
          Ver todas las propiedades
        </Link>
      </p>
      {parecidas.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="text-lg font-semibold">Te pueden interesar</h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {parecidas.map((s) => (
              <li key={s.codigo} data-testid="tarjeta">
                <TarjetaPropiedad p={s} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}

/** RF-061: schema.org RealEstateListing con la oferta en la moneda oficial. */
function jsonLd(p: Ficha, url: string, portada: string | null): string {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    name: p.titulo,
    url,
    ...(portada ? { image: portada } : {}),
    ...(p.descripcion ? { description: p.descripcion } : {}),
    ...(p.publicada_en ? { datePosted: p.publicada_en.slice(0, 10) } : {}),
    offers: {
      "@type": "Offer",
      price: p.precio,
      priceCurrency: p.moneda === "UF" ? "CLF" : "CLP",
      businessFunction: `http://purl.org/goodrelations/v1#${p.operacion === "venta" ? "Sell" : "LeaseOut"}`,
      availability: `https://schema.org/${p.estado === "disponible" ? "InStock" : p.estado === "proximamente" ? "PreOrder" : "SoldOut"}`,
    },
    about: {
      "@type": p.tipo === "casa" ? "SingleFamilyResidence" : "Apartment",
      numberOfBedrooms: p.dormitorios,
      numberOfBathroomsTotal: p.banos,
      ...(p.m2_construidos
        ? { floorSize: { "@type": "QuantitativeValue", value: p.m2_construidos, unitCode: "MTK" } }
        : {}),
      address: {
        "@type": "PostalAddress",
        addressLocality: p.comuna,
        addressCountry: "CL",
      },
    },
  });
}
