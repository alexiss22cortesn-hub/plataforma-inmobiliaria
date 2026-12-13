"use client";
import { useState, useTransition } from "react";
import { cambiarPublicacion } from "@/acciones/propiedades";

/** CA-11.2 a CA-11.4: publicar (con mínimos validados en la base) o despublicar sin perder datos. */
export function BotonPublicar(p: { id: string; publicada: boolean; faltantes: string[] }) {
  const [error, setError] = useState<string>();
  const [pendiente, iniciar] = useTransition();
  const alternar = () =>
    iniciar(async () => {
      setError((await cambiarPublicacion(p.id, !p.publicada)).error);
    });
  return (
    <div className="flex flex-col gap-2">
      <p>{p.publicada ? "Publicada: visible en el sitio." : "Borrador: no se ve en el sitio."}</p>
      {!p.publicada && p.faltantes.length > 0 && (
        <p className="text-sm text-amber-800">Para publicar falta: {p.faltantes.join(", ")}.</p>
      )}
      <button
        onClick={alternar}
        disabled={pendiente}
        className="self-start rounded border bg-white px-3 py-2 disabled:opacity-60"
      >
        {p.publicada ? "Despublicar" : "Publicar"}
      </button>
      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
