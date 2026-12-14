"use client";
import { useActionState } from "react";
import { guardarInmobiliaria, guardarLogo, type EstadoInmobiliaria } from "@/acciones/inmobiliaria";
import { SubidorFotos } from "./SubidorFotos";
import { urlMedio } from "@/lib/medios";

type Datos = {
  id: string;
  nombre: string;
  whatsapp: string;
  email_contacto: string | null;
  dias_visible_cerrada: number;
  logo_path: string | null;
};

const campo = "rounded border bg-white px-3 py-2";

/** HU-16: nombre, logo, WhatsApp, correo de contacto y días que una cerrada sigue visible. */
export function FormInmobiliaria({ d }: { d: Datos }) {
  const [estado, accion, guardando] = useActionState<EstadoInmobiliaria, FormData>(
    guardarInmobiliaria,
    undefined,
  );
  const v = estado?.valores ?? {
    nombre: d.nombre,
    whatsapp: d.whatsapp,
    email_contacto: d.email_contacto ?? "",
    dias_visible_cerrada: String(d.dias_visible_cerrada),
  };
  const err = (k: string) =>
    estado?.errores?.[k]?.[0] && <span className="text-red-700">{estado.errores[k]![0]}</span>;
  const logo = urlMedio(d.logo_path);

  return (
    <div className="flex max-w-xl flex-col gap-6">
      <section className="flex flex-col gap-2 rounded border bg-white p-4">
        <h2 className="font-semibold">Logo</h2>
        {logo && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={logo} alt="Logo actual" className="size-20 rounded border object-contain" />
        )}
        <SubidorFotos
          carpeta={`${d.id}/marca`}
          propiedadId=""
          multiple={false}
          etiqueta={logo ? "Cambiar logo" : "Subir logo"}
          alSubir={(s) => guardarLogo(s.path)}
        />
      </section>
      <form action={accion} className="flex flex-col gap-3 rounded border bg-white p-4">
        <label className="flex flex-col gap-1 text-sm">
          Nombre
          <input name="nombre" defaultValue={v.nombre} className={campo} />
          {err("nombre")}
        </label>
        <label className="flex flex-col gap-1 text-sm">
          WhatsApp (con código de país, solo números: 569XXXXXXXX)
          <input name="whatsapp" inputMode="numeric" defaultValue={v.whatsapp} className={campo} />
          {err("whatsapp")}
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Correo de contacto (recibe el aviso de cada consulta)
          <input
            name="email_contacto"
            type="email"
            defaultValue={v.email_contacto}
            className={campo}
          />
          {err("email_contacto")}
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Días que una propiedad arrendada o vendida sigue visible (0 a 60)
          <input
            name="dias_visible_cerrada"
            type="number"
            min={0}
            max={60}
            defaultValue={v.dias_visible_cerrada}
            className={campo}
          />
          {err("dias_visible_cerrada")}
        </label>
        {estado?.ok && (
          <p role="status" className="text-sm text-emerald-800">
            Datos guardados.
          </p>
        )}
        {estado?.error && (
          <p role="alert" className="text-sm text-red-700">
            {estado.error}
          </p>
        )}
        <button
          disabled={guardando}
          className="self-start rounded bg-slate-900 px-4 py-2 text-white disabled:opacity-50"
        >
          Guardar
        </button>
      </form>
    </div>
  );
}
