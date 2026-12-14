"use client";
import { useState, useTransition } from "react";
import { urlMedio } from "@/lib/medios";
import type { TipoAmbiente } from "@/dominio/ambientes";
import { SubidorFotos } from "./SubidorFotos";
import * as acc from "@/acciones/recorrido";

type Ambiente = {
  id: string;
  tipo: TipoAmbiente;
  nombre: string;
  orden: number;
  pos_x: number | null;
  pos_y: number | null;
};
type Medio = {
  id: string;
  ambiente_id: string | null;
  tipo: string;
  path: string;
  path_miniatura: string | null;
};
type Props = {
  propiedadId: string;
  carpeta: string;
  portadaId: string | null;
  plano: string | null;
  ambientes: Ambiente[];
  medios: Medio[];
};

const TIPOS: [TipoAmbiente, string][] = [
  ["acceso", "Acceso"],
  ["living", "Living"],
  ["comedor", "Comedor"],
  ["cocina", "Cocina"],
  ["dormitorio", "Dormitorio"],
  ["bano", "Baño"],
  ["patio", "Patio"],
  ["terraza", "Terraza"],
  ["logia", "Logia"],
  ["estacionamiento", "Estacionamiento"],
  ["otro", "Otro"],
];
const boton = "rounded border bg-white px-2 py-1 text-sm disabled:opacity-40";

/** HU-12: fotos, ambientes, plano y panorámicas de una propiedad. */
export function EditorRecorrido(p: Props) {
  const [pendiente, iniciar] = useTransition();
  const [aviso, setAviso] = useState<string | null>(null);
  const correr = (f: () => Promise<unknown>) =>
    iniciar(async () => {
      setAviso(null);
      const r = await f();
      if (r && typeof r === "object" && "error" in r && typeof r.error === "string")
        setAviso(r.error);
    });
  const fotos = p.medios.filter((m) => m.tipo === "foto");
  const grupos: { id: string | null; nombre: string }[] = [
    { id: null, nombre: "Sin ambiente" },
    ...p.ambientes.map((a) => ({ id: a.id, nombre: a.nombre })),
  ];

  return (
    <div className="flex flex-col gap-6" aria-busy={pendiente}>
      <section className="flex flex-col gap-3 rounded border bg-white p-4">
        <h2 className="font-semibold">Fotos ({fotos.length})</h2>
        <SubidorFotos carpeta={p.carpeta} propiedadId={p.propiedadId} />
        {aviso && (
          <p role="alert" className="rounded bg-amber-50 p-2 text-sm text-amber-900">
            {aviso}
          </p>
        )}
        {grupos.map((g) => {
          const propias = fotos.filter((f) => f.ambiente_id === g.id);
          if (!propias.length) return null;
          return (
            <div key={g.id ?? "sin"}>
              <h3 className="mb-2 text-sm font-semibold">{g.nombre}</h3>
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {propias.map((f, i) => (
                  <li key={f.id} className="flex flex-col gap-1 text-sm" data-testid="foto">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={urlMedio(f.path_miniatura ?? f.path)!}
                      alt=""
                      className="aspect-[4/3] w-full rounded object-cover"
                    />
                    <select
                      aria-label="Ambiente de la foto"
                      key={f.ambiente_id ?? ""}
                      defaultValue={f.ambiente_id ?? ""}
                      className="rounded border px-1 py-1"
                      onChange={(e) =>
                        correr(() => acc.asignarFoto(p.propiedadId, f.id, e.target.value || null))
                      }
                    >
                      <option value="">Sin ambiente</option>
                      {p.ambientes.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.nombre}
                        </option>
                      ))}
                    </select>
                    <div className="flex flex-wrap gap-1">
                      <button
                        type="button"
                        className={boton}
                        disabled={i === 0}
                        aria-label="Mover antes"
                        onClick={() => correr(() => acc.moverFoto(p.propiedadId, f.id, -1))}
                      >
                        ←
                      </button>
                      <button
                        type="button"
                        className={boton}
                        disabled={i === propias.length - 1}
                        aria-label="Mover después"
                        onClick={() => correr(() => acc.moverFoto(p.propiedadId, f.id, 1))}
                      >
                        →
                      </button>
                      {p.portadaId === f.id ? (
                        <span className="rounded bg-amber-100 px-2 py-1">Portada</span>
                      ) : (
                        <button
                          type="button"
                          className={boton}
                          onClick={() => correr(() => acc.elegirPortada(p.propiedadId, f.id))}
                        >
                          Usar de portada
                        </button>
                      )}
                      <button
                        type="button"
                        className={boton}
                        onClick={() =>
                          confirm("¿Eliminar esta foto?") &&
                          correr(() => acc.eliminarMedio(p.propiedadId, f.id))
                        }
                      >
                        Eliminar
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </section>

      <Ambientes {...p} correr={correr} />
      <Plano {...p} correr={correr} />
    </div>
  );
}

function Ambientes(p: Props & { correr: (f: () => Promise<unknown>) => void }) {
  const [tipo, setTipo] = useState<TipoAmbiente>("otro");
  const [nombre, setNombre] = useState("");
  const panoramica = (id: string) =>
    p.medios.find((m) => m.tipo === "panoramica" && m.ambiente_id === id);
  return (
    <section className="flex flex-col gap-3 rounded border bg-white p-4">
      <h2 className="font-semibold">Ambientes</h2>
      {p.ambientes.length === 0 && (
        <button
          type="button"
          className={`${boton} self-start`}
          onClick={() => p.correr(() => acc.crearAmbientesEstandar(p.propiedadId))}
        >
          Crear ambientes estándar
        </button>
      )}
      <ol className="flex flex-col divide-y">
        {p.ambientes.map((a, i) => (
          <li key={a.id} className="flex flex-wrap items-center gap-2 py-2" data-testid="ambiente">
            <input
              defaultValue={a.nombre}
              aria-label="Nombre del ambiente"
              className="min-w-32 flex-1 rounded border px-2 py-1"
              onBlur={(e) =>
                e.target.value !== a.nombre &&
                p.correr(() => acc.renombrarAmbiente(p.propiedadId, a.id, e.target.value))
              }
            />
            <button
              type="button"
              className={boton}
              disabled={i === 0}
              aria-label={`Subir ${a.nombre}`}
              onClick={() => p.correr(() => acc.moverAmbiente(p.propiedadId, a.id, -1))}
            >
              ↑
            </button>
            <button
              type="button"
              className={boton}
              disabled={i === p.ambientes.length - 1}
              aria-label={`Bajar ${a.nombre}`}
              onClick={() => p.correr(() => acc.moverAmbiente(p.propiedadId, a.id, 1))}
            >
              ↓
            </button>
            <SubidorFotos
              carpeta={p.carpeta}
              propiedadId={p.propiedadId}
              tipo="panoramica"
              ambienteId={a.id}
              multiple={false}
              etiqueta={panoramica(a.id) ? "Cambiar panorámica 360" : "Panorámica 360"}
            />
            <button
              type="button"
              className={boton}
              onClick={() =>
                confirm(`¿Eliminar ${a.nombre}? Sus fotos quedan sin ambiente.`) &&
                p.correr(() => acc.eliminarAmbiente(p.propiedadId, a.id))
              }
            >
              Eliminar
            </button>
          </li>
        ))}
      </ol>
      <form
        className="flex flex-wrap gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          p.correr(() => acc.agregarAmbiente(p.propiedadId, tipo, nombre));
          setNombre("");
        }}
      >
        <select
          aria-label="Tipo de ambiente"
          value={tipo}
          onChange={(e) => setTipo(e.target.value as TipoAmbiente)}
          className="rounded border px-2 py-1"
        >
          {TIPOS.map(([v, t]) => (
            <option key={v} value={v}>
              {t}
            </option>
          ))}
        </select>
        <input
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          placeholder="Nombre, ej. Sala de estar"
          aria-label="Nombre del nuevo ambiente"
          className="flex-1 rounded border px-2 py-1"
        />
        <button className={boton}>Agregar ambiente</button>
      </form>
    </section>
  );
}

/** CA-12.4: subir plano y ubicar cada ambiente con un toque (posición en %). */
function Plano(p: Props & { correr: (f: () => Promise<unknown>) => void }) {
  const [elegido, setElegido] = useState<string | null>(null);
  const url = urlMedio(p.plano);
  return (
    <section className="flex flex-col gap-3 rounded border bg-white p-4">
      <h2 className="font-semibold">Plano (opcional)</h2>
      <div className="flex flex-wrap gap-2">
        <SubidorFotos
          carpeta={p.carpeta}
          propiedadId={p.propiedadId}
          multiple={false}
          etiqueta={url ? "Cambiar plano" : "Subir plano"}
          alSubir={(s) => acc.guardarPlano(p.propiedadId, s.path)}
        />
        {url && (
          <button
            type="button"
            className={boton}
            onClick={() => p.correr(() => acc.guardarPlano(p.propiedadId, null))}
          >
            Quitar plano
          </button>
        )}
      </div>
      {url && (
        <>
          <p className="text-sm">Elige un ambiente y toca el plano donde está:</p>
          <div className="flex flex-wrap gap-1">
            {p.ambientes.map((a) => (
              <button
                key={a.id}
                type="button"
                aria-pressed={elegido === a.id}
                onClick={() => setElegido(a.id)}
                className={`${boton} ${elegido === a.id ? "bg-slate-900 text-white" : ""}`}
              >
                {a.nombre}
                {a.pos_x != null ? " ✓" : ""}
              </button>
            ))}
          </div>
          <div className="relative w-full max-w-2xl" data-testid="plano">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={url}
              alt="Plano de la propiedad"
              className="w-full cursor-crosshair rounded border"
              onClick={(e) => {
                if (!elegido) return;
                const r = e.currentTarget.getBoundingClientRect();
                const x = ((e.clientX - r.left) / r.width) * 100,
                  y = ((e.clientY - r.top) / r.height) * 100;
                p.correr(() => acc.ubicarAmbiente(p.propiedadId, elegido, x, y));
              }}
            />
            {p.ambientes
              .filter((a) => a.pos_x != null)
              .map((a) => (
                <span
                  key={a.id}
                  className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-slate-900 px-2 py-0.5 text-xs text-white"
                  style={{ left: `${a.pos_x}%`, top: `${a.pos_y}%` }}
                >
                  {a.nombre}
                </span>
              ))}
          </div>
        </>
      )}
    </section>
  );
}
