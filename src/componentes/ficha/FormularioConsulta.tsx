"use client";
import { useActionState, useEffect, useRef } from "react";
import Link from "next/link";
import { enviarConsulta, type EstadoConsulta } from "@/acciones/consulta";

const campo = "w-full rounded border bg-white px-3 py-2";

/** HU-06: nombre, teléfono o correo, mensaje y consentimiento con link a la política (CA-06.1). */
export function FormularioConsulta({ codigo }: { codigo: number }) {
  const [estado, accion, enviando] = useActionState<EstadoConsulta, FormData>(
    enviarConsulta,
    undefined,
  );
  const inicio = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (inicio.current && !inicio.current.value) inicio.current.value = String(Date.now());
  }, []);

  if (estado?.ok)
    return (
      <p role="status" className="rounded-lg border bg-emerald-50 p-4 text-emerald-900">
        ¡Gracias! Recibimos tu consulta y te contactaremos pronto.
      </p>
    );

  const v = estado?.valores ?? {};
  const err = (k: string) =>
    estado?.errores?.[k]?.[0] && (
      <span className="text-sm text-red-700" id={`error-${k}`}>
        {estado.errores[k]![0]}
      </span>
    );

  return (
    <form action={accion} className="flex flex-col gap-3 rounded-lg border bg-white p-4" noValidate>
      <h2 className="text-lg font-semibold">Déjanos tu consulta</h2>
      <input type="hidden" name="codigo" value={codigo} />
      <input type="hidden" name="t" ref={inicio} defaultValue={v.t} />
      {/* Campo trampa (CA-06.3): oculto para personas y lectores de pantalla */}
      <div aria-hidden className="absolute -left-[9999px]">
        <label>
          Sitio web
          <input name="sitio_web" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <label className="flex flex-col gap-1 text-sm">
        Nombre
        <input
          name="nombre"
          defaultValue={v.nombre}
          autoComplete="name"
          required
          className={campo}
        />
        {err("nombre")}
      </label>
      <label className="flex flex-col gap-1 text-sm">
        Teléfono
        <input
          name="telefono"
          type="tel"
          defaultValue={v.telefono}
          autoComplete="tel"
          placeholder="+56 9 1234 5678"
          className={campo}
        />
        {err("telefono")}
      </label>
      <label className="flex flex-col gap-1 text-sm">
        Correo
        <input
          name="email"
          type="email"
          defaultValue={v.email}
          autoComplete="email"
          className={campo}
        />
        {err("email")}
      </label>
      <label className="flex flex-col gap-1 text-sm">
        Mensaje (opcional)
        <textarea
          name="mensaje"
          defaultValue={v.mensaje}
          rows={3}
          maxLength={1000}
          className={campo}
        />
      </label>
      <label className="flex items-start gap-2 text-sm">
        <input
          type="checkbox"
          name="consentimiento"
          defaultChecked={v.consentimiento === "on"}
          className="mt-0.5 size-5 shrink-0"
        />
        <span>
          Acepto que usen mis datos para responder esta consulta, según la{" "}
          <Link href="/privacidad" className="underline" target="_blank">
            política de privacidad
          </Link>
          .
        </span>
      </label>
      {err("consentimiento")}
      {estado?.error && (
        <p role="alert" className="text-sm text-red-700">
          {estado.error}
        </p>
      )}
      <button
        disabled={enviando}
        className="rounded bg-[var(--marca)] px-4 py-2 font-medium text-white disabled:opacity-50"
      >
        {enviando ? "Enviando…" : "Enviar consulta"}
      </button>
    </form>
  );
}
