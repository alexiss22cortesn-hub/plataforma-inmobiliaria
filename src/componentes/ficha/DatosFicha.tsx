import type { Ficha } from "@/datos/publico";
import { formatearCLP, formatearFecha } from "@/dominio/precio";

const SI_NO = (v: boolean) => (v ? "Sí" : "No");
const MASCOTAS = { si: "Sí", no: "No", consultar: "A consultar" } as const;
const m2 = (n: number) => `${new Intl.NumberFormat("es-CL").format(n)} m²`;

/** CA-03.1: todos los campos de la sección 6 con valor; los vacíos no se muestran. */
export function DatosFicha({ p }: { p: Ficha }) {
  const grupos: [string, [string, string | null | undefined][]][] = [
    [
      "Características",
      [
        ["Dormitorios", String(p.dormitorios)],
        ["Baños", String(p.banos)],
        ["Estacionamientos", p.estacionamientos > 0 ? String(p.estacionamientos) : "No tiene"],
        ["Superficie construida", p.m2_construidos ? m2(p.m2_construidos) : null],
        ["Superficie del terreno", p.m2_terreno ? m2(p.m2_terreno) : null],
        ["Bodega", SI_NO(p.bodega)],
        ["Patio", SI_NO(p.patio)],
        ["Amoblado", SI_NO(p.amoblado)],
        ["Acepta mascotas", MASCOTAS[p.acepta_mascotas]],
        ["Disponible desde", p.disponible_desde ? formatearFecha(p.disponible_desde) : null],
      ],
    ],
    [
      "Costos y requisitos",
      [
        ["Gastos comunes", p.gastos_comunes ? formatearCLP(p.gastos_comunes) : null],
        ["Renta mínima", p.renta_minima ? formatearCLP(p.renta_minima) : null],
        ["Requiere aval", p.requiere_aval == null ? null : SI_NO(p.requiere_aval)],
        ["Meses de garantía", p.meses_garantia != null ? String(p.meses_garantia) : null],
      ],
    ],
  ];
  return (
    <>
      {grupos.map(([titulo, filas]) => {
        const conValor = filas.filter(([, v]) => v != null && v !== "");
        if (!conValor.length) return null;
        return (
          <section key={titulo} aria-labelledby={`g-${titulo}`}>
            <h2 id={`g-${titulo}`} className="mb-2 text-lg font-semibold">
              {titulo}
            </h2>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-3">
              {conValor.map(([k, v]) => (
                <div key={k}>
                  <dt className="text-sm text-slate-600">{k}</dt>
                  <dd className="font-medium">{v}</dd>
                </div>
              ))}
            </dl>
          </section>
        );
      })}
    </>
  );
}
