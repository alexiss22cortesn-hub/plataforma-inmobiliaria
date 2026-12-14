import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { inmobiliariaActual, obtenerInmobiliaria } from "@/datos/publico";
import { urlMedio } from "@/lib/medios";
import { RegistrarSW } from "@/componentes/RegistrarSW";

export const metadata: Metadata = {
  description:
    "Casas y departamentos en arriendo y venta, con fotos, recorrido por ambientes y precio en pesos y UF.",
};

/** Marco público: cabecera con la marca de la inmobiliaria del dominio y pie con privacidad. */
export default function LayoutPublico({ children }: LayoutProps<"/">) {
  return (
    <Suspense fallback={<div className="min-h-dvh" aria-busy />}>
      <Marco>{children}</Marco>
    </Suspense>
  );
}

async function Marco({ children }: { children: React.ReactNode }) {
  const inm = await obtenerInmobiliaria(await inmobiliariaActual());
  const logo = urlMedio(inm.logo_path);
  return (
    <div
      className="flex min-h-dvh flex-col bg-slate-50 text-slate-900"
      style={{ "--marca": inm.color_primario ?? "#1f4e79" } as React.CSSProperties}
    >
      <RegistrarSW />
      {inm.es_demo && (
        <p className="bg-amber-300 px-4 py-1 text-center text-sm font-medium text-amber-950">
          Sitio de demostración: propiedades ficticias
        </p>
      )}
      <header className="bg-[var(--marca)] text-white">
        <div className="mx-auto flex w-full max-w-6xl items-center gap-3 px-4 py-3">
          <Link href="/" className="flex items-center gap-2 font-semibold">
            {logo && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logo} alt="" width={32} height={32} className="size-8 rounded bg-white" />
            )}
            {inm.nombre}
          </Link>
        </div>
      </header>
      <div className="mx-auto w-full max-w-6xl flex-1 px-4 py-4">{children}</div>
      <footer className="border-t bg-white">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap gap-4 px-4 py-4 pb-24 text-sm text-slate-600 sm:pb-4">
          <span>© {inm.nombre}</span>
          <Link href="/privacidad" className="underline">
            Política de privacidad
          </Link>
        </div>
      </footer>
    </div>
  );
}
