"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { aQuery, leerFiltros, type Filtros as F } from "@/dominio/filtros";

type Zonas = {
  comunas: { id: number; nombre: string }[];
  sectores: { id: number; comuna_id: number; nombre: string }[];
};

const campo = "w-full rounded border bg-white px-2 py-2";

/**
 * HU-02: formulario GET (funciona sin JavaScript). Con JavaScript: URL limpia al aplicar (CA-02.2),
 * panel desplegable en móvil y conteo de resultados antes de aplicar (CA-02.4).
 */
/** Se monta con `key` = query actual: al aplicar, el estado (conteo, panel) parte de nuevo. */
export function Filtros({ f, zonas, total }: { f: F; zonas: Zonas; total: number }) {
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const [abierto, setAbierto] = useState(false);
  const [comuna, setComuna] = useState(f.comuna ? String(f.comuna) : "");
  const [conteo, setConteo] = useState(total);
  const pedido = useRef(0);

  const actuales = () =>
    leerFiltros(Object.fromEntries(new FormData(form.current!) as unknown as [string, string][]));

  const recontar = () => {
    const n = ++pedido.current;
    fetch(`/api/catalogo/conteo${aQuery({ ...actuales(), pagina: 1 })}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => n === pedido.current && d && setConteo(d.total))
      .catch(() => {});
  };

  return (
    <div className="flex flex-col gap-3">
      <button
        type="button"
        className="rounded border bg-white px-3 py-2 text-left font-medium sm:hidden"
        aria-expanded={abierto}
        aria-controls="filtros"
        onClick={() => setAbierto(!abierto)}
      >
        {abierto ? "Ocultar filtros" : "Filtros"}
      </button>
      <form
        id="filtros"
        ref={form}
        action="/"
        className={`flex flex-col gap-3 rounded-lg border bg-white p-3 ${abierto ? "" : "max-sm:hidden"}`}
        onChange={recontar}
        onSubmit={(e) => {
          e.preventDefault();
          setAbierto(false);
          router.push(`/${aQuery({ ...actuales(), pagina: 1 })}`);
        }}
      >
        <input type="hidden" name="operacion" value={f.operacion} />
        <label className="flex flex-col gap-1 text-sm">
          Comuna
          <select
            name="comuna"
            value={comuna}
            onChange={(e) => setComuna(e.target.value)}
            className={campo}
          >
            <option value="">Todas</option>
            {zonas.comunas.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nombre}
              </option>
            ))}
          </select>
        </label>
        {zonas.sectores.some((s) => String(s.comuna_id) === comuna) && (
          <label className="flex flex-col gap-1 text-sm">
            Sector
            <select name="sector" defaultValue={f.sector ?? ""} className={campo} key={comuna}>
              <option value="">Todos</option>
              {zonas.sectores
                .filter((s) => String(s.comuna_id) === comuna)
                .map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nombre}
                  </option>
                ))}
            </select>
          </label>
        )}
        <label className="flex flex-col gap-1 text-sm">
          Tipo
          <select name="tipo" defaultValue={f.tipo ?? ""} className={campo}>
            <option value="">Casa o departamento</option>
            <option value="casa">Casa</option>
            <option value="departamento">Departamento</option>
          </select>
        </label>
        <fieldset className="flex flex-col gap-1 text-sm">
          <legend className="mb-1">Precio</legend>
          <select
            name="moneda"
            defaultValue={f.moneda}
            className={campo}
            aria-label="Moneda del precio"
          >
            <option value="CLP">En pesos</option>
            <option value="UF">En UF</option>
          </select>
          <div className="flex gap-2">
            <input
              name="precio_min"
              inputMode="decimal"
              defaultValue={f.precio_min ?? ""}
              placeholder="Desde"
              aria-label="Precio desde"
              className={campo}
            />
            <input
              name="precio_max"
              inputMode="decimal"
              defaultValue={f.precio_max ?? ""}
              placeholder="Hasta"
              aria-label="Precio hasta"
              className={campo}
            />
          </div>
        </fieldset>
        <div className="flex gap-2">
          <label className="flex flex-1 flex-col gap-1 text-sm">
            Dormitorios
            <select name="dorm" defaultValue={f.dorm ?? ""} className={campo}>
              <option value="">Cualquiera</option>
              {[1, 2, 3, 4].map((n) => (
                <option key={n} value={n}>
                  {n} o más
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-1 flex-col gap-1 text-sm">
            Baños
            <select name="banos" defaultValue={f.banos ?? ""} className={campo}>
              <option value="">Cualquiera</option>
              {[1, 2, 3].map((n) => (
                <option key={n} value={n}>
                  {n} o más
                </option>
              ))}
            </select>
          </label>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            name="estac"
            value="1"
            defaultChecked={f.estac}
            className="size-5"
          />
          Con estacionamiento
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            name="mascotas"
            value="1"
            defaultChecked={f.mascotas}
            className="size-5"
          />
          Acepta mascotas
        </label>
        <button className="rounded bg-[var(--marca)] px-3 py-2 font-medium text-white">
          Ver {conteo} {conteo === 1 ? "resultado" : "resultados"}
        </button>
      </form>
    </div>
  );
}
