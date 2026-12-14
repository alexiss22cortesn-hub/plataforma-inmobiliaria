"use client";
import { useRef, useState } from "react";
import dynamic from "next/dynamic";
import type { Recorrido as DatosRecorrido } from "@/datos/recorrido";
import { ordenarAmbientes } from "@/dominio/ambientes";
import { idYouTube } from "@/dominio/video";

const VisorPanoramica = dynamic(() => import("./VisorPanoramica"), {
  ssr: false,
  loading: () => <p className="p-4 text-white">Cargando 360…</p>,
});

/** RF-022 / HU-04: recorrido por ambientes con plano opcional, fotos, video y panorámica. */
export function Recorrido({ datos }: { datos: DatosRecorrido }) {
  // CA-04.2: sin plano, orden estándar; con plano, el orden del administrador
  const ambientes = datos.plano
    ? datos.ambientes
    : ordenarAmbientes(datos.ambientes.map((a, i) => ({ ...a, orden: i })));
  const [abierto, setAbierto] = useState<number | null>(null);
  const dialogo = useRef<HTMLDialogElement>(null);
  const abrir = (i: number) => {
    setAbierto(i);
    if (!dialogo.current?.open) dialogo.current?.showModal();
  };
  const actual = abierto == null ? null : ambientes[abierto];

  if (!ambientes.length && !datos.video) return null;

  return (
    <section aria-labelledby="titulo-recorrido" className="flex flex-col gap-4">
      <h2 id="titulo-recorrido" className="text-lg font-semibold">
        Recorre la casa
      </h2>

      {datos.plano && (
        <div className="relative w-full max-w-2xl" data-testid="plano-publico">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={datos.plano}
            alt="Plano de la propiedad"
            className="w-full rounded border"
            loading="lazy"
          />
          {ambientes.map((a, i) =>
            a.pos ? (
              <button
                key={a.id}
                type="button"
                onClick={() => abrir(i)}
                className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-slate-900/90 px-2 py-1 text-xs text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                style={{ left: `${a.pos.x}%`, top: `${a.pos.y}%` }}
              >
                {a.nombre}
              </button>
            ) : null,
          )}
        </div>
      )}

      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {ambientes.map((a, i) => (
          <li key={a.id}>
            <button
              type="button"
              onClick={() => abrir(i)}
              className="flex w-full flex-col gap-1 text-left"
            >
              {a.fotos[0] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={a.fotos[0].miniatura}
                  alt=""
                  loading="lazy"
                  className="aspect-[4/3] w-full rounded object-cover"
                />
              ) : (
                <span className="flex aspect-[4/3] w-full items-center justify-center rounded bg-slate-200">
                  360°
                </span>
              )}
              <span className="text-sm">
                {a.nombre} · {a.fotos.length} {a.fotos.length === 1 ? "foto" : "fotos"}
                {a.panoramica ? " · 360°" : ""}
              </span>
            </button>
          </li>
        ))}
      </ul>

      {datos.video && <Video url={datos.video} />}

      <dialog
        ref={dialogo}
        onClose={() => setAbierto(null)}
        aria-label={actual?.nombre}
        className="m-0 h-full max-h-none w-full max-w-none bg-black p-0 text-white backdrop:bg-black"
      >
        {actual && (
          <VisorAmbiente
            key={actual.id}
            ambiente={actual}
            anterior={abierto! > 0 ? () => abrir(abierto! - 1) : undefined}
            siguiente={abierto! < ambientes.length - 1 ? () => abrir(abierto! + 1) : undefined}
            cerrar={() => dialogo.current?.close()}
          />
        )}
      </dialog>
    </section>
  );
}

/** CA-04.3 / CA-04.4: fotos a pantalla completa con deslizamiento nativo; anterior/siguiente ambiente. */
function VisorAmbiente(p: {
  ambiente: DatosRecorrido["ambientes"][number];
  anterior?: () => void;
  siguiente?: () => void;
  cerrar: () => void;
}) {
  const [en360, setEn360] = useState(p.ambiente.fotos.length === 0);
  const boton = "rounded bg-white/15 px-3 py-2 disabled:opacity-30";
  return (
    <div className="flex h-full flex-col">
      <header className="flex items-center gap-2 p-2">
        <h3 className="mr-auto font-semibold">{p.ambiente.nombre}</h3>
        {p.ambiente.panoramica && p.ambiente.fotos.length > 0 && (
          <button type="button" className={boton} onClick={() => setEn360(!en360)}>
            {en360 ? "Ver fotos" : "Ver en 360°"}
          </button>
        )}
        <button type="button" className={boton} onClick={p.cerrar} aria-label="Cerrar">
          ✕
        </button>
      </header>
      <div className="min-h-0 flex-1">
        {en360 && p.ambiente.panoramica ? (
          <VisorPanoramica url={p.ambiente.panoramica} />
        ) : (
          <ul
            className="flex h-full snap-x snap-mandatory overflow-x-auto"
            tabIndex={0}
            aria-label={`Fotos de ${p.ambiente.nombre}`}
          >
            {p.ambiente.fotos.map((f, i) => (
              <li
                key={f.url}
                className="flex h-full w-full shrink-0 snap-center items-center justify-center"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={f.url}
                  alt={`${p.ambiente.nombre}, foto ${i + 1} de ${p.ambiente.fotos.length}`}
                  className="max-h-full max-w-full object-contain"
                  width={f.ancho ?? undefined}
                  height={f.alto ?? undefined}
                  loading={i === 0 ? "eager" : "lazy"}
                />
              </li>
            ))}
          </ul>
        )}
      </div>
      <footer className="flex justify-between gap-2 p-2">
        <button type="button" className={boton} onClick={p.anterior} disabled={!p.anterior}>
          ← Ambiente anterior
        </button>
        <button type="button" className={boton} onClick={p.siguiente} disabled={!p.siguiente}>
          Ambiente siguiente →
        </button>
      </footer>
    </div>
  );
}

/** CA-04.5: miniatura primero, iframe solo al tocar (no castiga el rendimiento). */
function Video({ url }: { url: string }) {
  const id = idYouTube(url);
  const [activo, setActivo] = useState(false);
  if (!id) return null;
  return (
    <div className="relative aspect-video w-full max-w-2xl overflow-hidden rounded bg-black">
      {activo ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1`}
          title="Video del recorrido"
          allow="autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
          className="h-full w-full"
        />
      ) : (
        <button
          type="button"
          onClick={() => setActivo(true)}
          className="h-full w-full"
          aria-label="Ver video del recorrido"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover opacity-80"
          />
          <span className="absolute inset-0 m-auto flex size-16 items-center justify-center rounded-full bg-white/90 text-2xl text-black">
            ▶
          </span>
        </button>
      )}
    </div>
  );
}
