"use client";
import { useActionState } from "react";
import type { EstadoFormulario } from "@/acciones/auth";

type Campo = { name: string; label: string; type: string; autoComplete: string };

/** Formulario corto del acceso (login, recuperar, nueva clave). */
export function FormularioAcceso(props: {
  accion: (e: EstadoFormulario, d: FormData) => Promise<EstadoFormulario>;
  campos: Campo[];
  boton: string;
}) {
  const [estado, enviar, pendiente] = useActionState(props.accion, undefined);
  return (
    <form action={enviar} className="flex flex-col gap-3">
      {props.campos.map((c) => (
        <label key={c.name} className="flex flex-col gap-1 text-sm">
          {c.label}
          <input {...c} id={c.name} required className="rounded border px-3 py-2 text-base" />
        </label>
      ))}
      {estado?.error && (
        <p role="alert" className="text-sm text-red-700">
          {estado.error}
        </p>
      )}
      {estado?.ok && (
        <p role="status" className="text-sm text-green-800">
          {estado.ok}
        </p>
      )}
      <button
        disabled={pendiente}
        className="rounded bg-slate-900 px-4 py-2 text-white disabled:opacity-60"
      >
        {pendiente ? "Enviando…" : props.boton}
      </button>
    </form>
  );
}
