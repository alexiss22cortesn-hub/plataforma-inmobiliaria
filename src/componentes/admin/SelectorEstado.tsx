"use client";
import { cambiarEstado } from "@/acciones/propiedades";
import {
  ESTADOS_POR_OPERACION,
  ETIQUETA_ESTADO,
  type Estado,
  type Operacion,
} from "@/dominio/estados";

/** CA-13.1: cambiar el estado en ≤ 2 toques (abrir el menú y elegir). Solo estados válidos (CA-13.2). */
export function SelectorEstado(p: {
  id: string;
  operacion: Operacion;
  estado: Estado;
  etiqueta?: string;
}) {
  return (
    <form action={cambiarEstado}>
      <input type="hidden" name="id" value={p.id} />
      <input type="hidden" name="operacion" value={p.operacion} />
      <select
        name="estado"
        aria-label={p.etiqueta ?? "Estado"}
        defaultValue={p.estado}
        onChange={(e) => e.currentTarget.form?.requestSubmit()}
        className="rounded border bg-white px-2 py-1"
      >
        {ESTADOS_POR_OPERACION[p.operacion].map((e) => (
          <option key={e} value={e}>
            {ETIQUETA_ESTADO[e]}
          </option>
        ))}
      </select>
    </form>
  );
}
