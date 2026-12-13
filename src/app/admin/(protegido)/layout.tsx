import { Suspense } from "react";
import Link from "next/link";
import { requerirAdmin } from "@/datos/sesion";
import { salir } from "@/acciones/auth";

/** Exige sesión y membresía (T-030). La lectura de la sesión va detrás de Suspense (cacheComponents). */
export default function LayoutProtegido({ children }: LayoutProps<"/admin">) {
  return (
    <Suspense fallback={<p className="p-4">Cargando…</p>}>
      <Protegido>{children}</Protegido>
    </Suspense>
  );
}

async function Protegido({ children }: { children: React.ReactNode }) {
  const { supabase, inmobiliariaId, user } = await requerirAdmin();
  const { data: inm } = await supabase
    .from("inmobiliarias")
    .select("nombre")
    .eq("id", inmobiliariaId)
    .single();
  return (
    <>
      <header className="flex flex-wrap items-center gap-4 border-b bg-white px-4 py-3">
        <strong>{inm?.nombre}</strong>
        <nav className="flex gap-4 text-sm">
          <Link href="/admin/propiedades">Propiedades</Link>
        </nav>
        <form action={salir} className="ml-auto text-sm">
          <span className="mr-3 text-slate-500">{user.email}</span>
          <button className="underline">Salir</button>
        </form>
      </header>
      <main className="mx-auto w-full max-w-5xl p-4">{children}</main>
    </>
  );
}
