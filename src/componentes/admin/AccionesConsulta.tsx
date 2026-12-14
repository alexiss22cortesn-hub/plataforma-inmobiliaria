"use client";
import { useState, useTransition } from "react";
import { eliminarConsulta, marcarAtendida } from "@/acciones/consultas";

const boton = "rounded border bg-white px-3 py-1.5 text-sm disabled:opacity-50";

/** CA-14.2, CA-14.3, CA-14.5: contactar, atender o deshacer, eliminar. */
export function AccionesConsulta(p: {
  id: string;
  atendida: boolean;
  whatsapp: string | null;
  email: string | null;
}) {
  const [pendiente, iniciar] = useTransition();
  const [copiado, setCopiado] = useState(false);
  return (
    <div className="flex flex-wrap gap-2">
      {p.whatsapp && (
        <a
          href={`https://wa.me/${p.whatsapp}`}
          target="_blank"
          rel="noopener"
          className="rounded bg-[#1f7a43] px-3 py-1.5 text-sm text-white"
        >
          Abrir WhatsApp
        </a>
      )}
      {p.email && (
        <button
          type="button"
          className={boton}
          onClick={async () => {
            await navigator.clipboard?.writeText(p.email!);
            setCopiado(true);
          }}
        >
          {copiado ? "Correo copiado" : "Copiar correo"}
        </button>
      )}
      <button
        type="button"
        className={boton}
        disabled={pendiente}
        onClick={() => iniciar(() => marcarAtendida(p.id, !p.atendida))}
      >
        {p.atendida ? "Marcar sin atender" : "Marcar atendida"}
      </button>
      <button
        type="button"
        className={`${boton} text-red-700`}
        disabled={pendiente}
        onClick={() =>
          confirm(
            "¿Eliminar esta consulta? Se borran los datos de la persona y no se puede deshacer.",
          ) && iniciar(() => eliminarConsulta(p.id))
        }
      >
        Eliminar
      </button>
    </div>
  );
}
