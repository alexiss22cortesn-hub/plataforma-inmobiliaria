"use client";
import { createContext, use, useActionState, useState } from "react";
import { guardarPropiedad } from "@/acciones/propiedades";
import { SelectorPunto } from "./SelectorPunto";

type Valores = Record<string, string | number | boolean | null | undefined>;
type Ubicaciones = {
  comunas: { id: number; nombre: string }[];
  sectores: { id: number; comuna_id: number; nombre: string }[];
};

const css = "rounded border bg-white px-3 py-2 text-base";

type Contexto = {
  v: (k: string) => string | undefined;
  err: (k: string) => string | undefined;
  valores: Valores;
};
const Ctx = createContext<Contexto>({ v: () => undefined, err: () => undefined, valores: {} });

function Campo(p: {
  name: string;
  label: string;
  type?: string;
  required?: boolean;
  step?: string;
  max?: number;
}) {
  const { v, err } = use(Ctx);
  return (
    <label className="flex flex-col gap-1 text-sm">
      {p.label}
      <input
        name={p.name}
        id={p.name}
        type={p.type ?? "text"}
        defaultValue={v(p.name)}
        required={p.required}
        step={p.step}
        maxLength={p.max}
        inputMode={p.type === "number" ? "decimal" : undefined}
        className={css}
      />
      {err(p.name) && <span className="text-red-700">{err(p.name)}</span>}
    </label>
  );
}
function Lista(p: { name: string; label: string; opciones: [string, string][]; vacio?: string }) {
  const { v, err } = use(Ctx);
  return (
    <label className="flex flex-col gap-1 text-sm">
      {p.label}
      <select name={p.name} id={p.name} defaultValue={v(p.name) ?? ""} className={css}>
        {p.vacio !== undefined && <option value="">{p.vacio}</option>}
        {p.opciones.map(([val, t]) => (
          <option key={val} value={val}>
            {t}
          </option>
        ))}
      </select>
      {err(p.name) && <span className="text-red-700">{err(p.name)}</span>}
    </label>
  );
}
function Casilla(p: { name: string; label: string }) {
  const { valores } = use(Ctx);
  return (
    <label className="flex items-center gap-2 text-sm">
      <input
        type="checkbox"
        name={p.name}
        defaultChecked={valores[p.name] === true || valores[p.name] === "on"}
        className="size-5"
      />{" "}
      {p.label}
    </label>
  );
}
function Grupo(p: { titulo: string; children: React.ReactNode }) {
  return (
    <fieldset className="grid gap-3 rounded border bg-white p-4 sm:grid-cols-2">
      <legend className="px-1 font-semibold">{p.titulo}</legend>
      {p.children}
    </fieldset>
  );
}
/** HU-11 / CA-11.1: campos de la sección 6 agrupados; usable en el celular (CA-11.6). */
export function FormPropiedad({
  valores: iniciales = {},
  ubicaciones,
}: {
  valores?: Valores;
  ubicaciones: Ubicaciones;
}) {
  const [estado, enviar, pendiente] = useActionState(guardarPropiedad, undefined);
  // tras un error, React resetea el formulario a los defaultValue: se rellenan con lo enviado
  const valores: Valores = estado?.valores ?? iniciales;
  const [comuna, setComuna] = useState(String(iniciales.comuna_id ?? ""));
  const err = (k: string) => estado?.errores?.[k]?.[0];
  const v = (k: string) => (valores[k] == null ? undefined : String(valores[k]));

  return (
    <Ctx value={{ v, err, valores }}>
      <form action={enviar} className="flex flex-col gap-4">
        {valores.id && <input type="hidden" name="id" value={String(valores.id)} />}
        <Grupo titulo="General">
          <Lista
            name="operacion"
            label="Operación"
            opciones={[
              ["arriendo", "Arriendo"],
              ["venta", "Venta"],
            ]}
          />
          <Lista
            name="tipo"
            label="Tipo"
            opciones={[
              ["casa", "Casa"],
              ["departamento", "Departamento"],
            ]}
          />
          <div className="sm:col-span-2">
            <Campo name="titulo" label="Título corto" required max={80} />
          </div>
        </Grupo>
        <Grupo titulo="Precio">
          <Campo name="precio" label="Precio" type="number" step="any" required />
          <Lista
            name="moneda"
            label="Moneda"
            opciones={[
              ["CLP", "Pesos"],
              ["UF", "UF"],
            ]}
          />
          <Campo name="gastos_comunes" label="Gastos comunes (pesos)" type="number" />
        </Grupo>
        <Grupo titulo="Características">
          <Campo name="dormitorios" label="Dormitorios" type="number" required />
          <Campo name="banos" label="Baños" type="number" required />
          <Campo name="estacionamientos" label="Estacionamientos" type="number" />
          <Campo name="m2_construidos" label="Metros construidos" type="number" step="any" />
          <Campo name="m2_terreno" label="Metros de terreno" type="number" step="any" />
          <Lista
            name="acepta_mascotas"
            label="Acepta mascotas"
            opciones={[
              ["consultar", "A consultar"],
              ["si", "Sí"],
              ["no", "No"],
            ]}
          />
          <Campo name="disponible_desde" label="Disponible desde" type="date" />
          <div className="flex flex-wrap gap-4 sm:col-span-2">
            <Casilla name="bodega" label="Bodega" />
            <Casilla name="patio" label="Patio" />
            <Casilla name="amoblado" label="Amoblado" />
          </div>
        </Grupo>
        <Grupo titulo="Requisitos (arriendo)">
          <Campo name="renta_minima" label="Renta mínima (pesos)" type="number" />
          <Campo name="meses_garantia" label="Meses de garantía" type="number" />
          <Lista
            name="requiere_aval"
            label="Requiere aval"
            vacio="Sin indicar"
            opciones={[
              ["si", "Sí"],
              ["no", "No"],
            ]}
          />
        </Grupo>
        <Grupo titulo="Ubicación">
          <label className="flex flex-col gap-1 text-sm">
            Comuna
            <select
              name="comuna_id"
              id="comuna_id"
              value={comuna}
              onChange={(e) => setComuna(e.target.value)}
              required
              className={css}
            >
              <option value="">Elige una comuna</option>
              {ubicaciones.comunas.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre}
                </option>
              ))}
            </select>
            {err("comuna_id") && <span className="text-red-700">{err("comuna_id")}</span>}
          </label>
          <Lista
            name="sector_id"
            label="Sector"
            vacio="Sin sector"
            opciones={ubicaciones.sectores
              .filter((s) => String(s.comuna_id) === comuna)
              .map((s) => [String(s.id), s.nombre])}
          />
          <div className="sm:col-span-2">
            <Campo name="direccion_exacta" label="Dirección exacta (privada)" required />
          </div>
          <div className="sm:col-span-2">
            <SelectorPunto
              lat={valores.lat as number | undefined}
              lng={valores.lng as number | undefined}
              error={err("lat")}
            />
          </div>
        </Grupo>
        <Grupo titulo="Descripción">
          <div className="sm:col-span-2">
            <Campo
              name="video_url"
              label="Video del recorrido (link de YouTube, puede ser no listado)"
              type="url"
            />
          </div>
          <label className="flex flex-col gap-1 text-sm sm:col-span-2">
            Descripción
            <textarea name="descripcion" defaultValue={v("descripcion")} rows={5} className={css} />
          </label>
          <label className="flex flex-col gap-1 text-sm sm:col-span-2">
            Notas internas (privadas)
            <textarea
              name="notas_internas"
              defaultValue={v("notas_internas")}
              rows={2}
              className={css}
            />
          </label>
        </Grupo>
        {estado?.error && (
          <p role="alert" className="text-red-700">
            {estado.error}
          </p>
        )}
        <button
          disabled={pendiente}
          className="sticky bottom-2 rounded bg-slate-900 px-4 py-3 text-white disabled:opacity-60"
        >
          {pendiente ? "Guardando…" : "Guardar"}
        </button>
      </form>
    </Ctx>
  );
}
