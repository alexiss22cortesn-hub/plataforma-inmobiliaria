import Link from "next/link";
import { requerirAdmin } from "@/datos/sesion";
import { listarConsultas } from "@/datos/panel";
import { numeroWhatsApp } from "@/dominio/contacto";
import { AccionesConsulta } from "@/componentes/admin/AccionesConsulta";

const fecha = new Intl.DateTimeFormat("es-CL", {
  timeZone: "America/Santiago",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

/** HU-14: consultas, no atendidas primero (CA-14.1). */
export default async function Consultas() {
  const { supabase, inmobiliariaId } = await requerirAdmin();
  const consultas = await listarConsultas(supabase, inmobiliariaId);
  return (
    <>
      <h1 className="mb-1 text-xl font-semibold">Consultas</h1>
      <p className="mb-4 text-sm text-slate-600">
        Las consultas atendidas se eliminan solas 12 meses después de atendidas.
      </p>
      {consultas.length === 0 ? (
        <p className="text-slate-600">Aún no hay consultas.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {consultas.map((c) => (
            <li
              key={c.id}
              data-testid="consulta"
              className={`flex flex-col gap-2 rounded border p-3 ${c.atendida ? "bg-slate-100 text-slate-600" : "bg-white"}`}
            >
              <div className="flex flex-wrap items-baseline gap-x-3">
                <strong>{c.nombre}</strong>
                <span className="text-sm">{fecha.format(new Date(c.creado_en))}</span>
                <span className="text-sm">{c.atendida ? "Atendida" : "Sin atender"}</span>
              </div>
              {c.propiedad ? (
                <Link href={`/admin/propiedades/${c.propiedad.id}`} className="text-sm underline">
                  #{c.propiedad.codigo} {c.propiedad.titulo}
                </Link>
              ) : (
                <span className="text-sm">Propiedad eliminada</span>
              )}
              <p className="text-sm">{[c.telefono, c.email].filter(Boolean).join(" · ")}</p>
              {c.mensaje && <p className="whitespace-pre-line">{c.mensaje}</p>}
              <AccionesConsulta
                id={c.id}
                atendida={c.atendida}
                whatsapp={c.telefono ? numeroWhatsApp(c.telefono) : null}
                email={c.email}
              />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
