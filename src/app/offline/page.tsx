import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Sin conexión", robots: { index: false } };

/** CA-07.2: página amable sin conexión (la guarda el service worker; no depende de datos). */
export default function SinConexion() {
  return (
    <main className="mx-auto flex max-w-md flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-2xl font-semibold">Sin conexión</h1>
      <p>
        Parece que no tienes internet en este momento. Revisa tu conexión y vuelve a intentarlo.
      </p>
      <Link href="/" className="rounded bg-slate-900 px-4 py-2 text-white">
        Reintentar
      </Link>
    </main>
  );
}
