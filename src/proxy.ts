import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { conCache, HEADER_INMOBILIARIA, resolverInmobiliaria } from "@/lib/inmobiliaria";
import { actualizarSesion } from "@/lib/supabase/proxy";
import { SUPABASE_ANON_KEY, SUPABASE_URL } from "@/lib/supabase/env";

const buscar = conCache(async (campo, valor) => {
  const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: false },
  });
  const { data } = await supabase
    .from("v_inmobiliaria_publica")
    .select("id")
    .eq(campo, valor)
    .maybeSingle();
  return data?.id ?? null;
});

export async function proxy(request: NextRequest) {
  const headers = new Headers(request.headers);
  headers.delete(HEADER_INMOBILIARIA); // nunca confiar en el valor que mande el cliente

  const id = await resolverInmobiliaria(
    request.headers.get("host"),
    buscar,
    process.env.INMOBILIARIA_POR_DEFECTO,
  );
  if (!id) return new NextResponse("Sitio no encontrado", { status: 404 });
  headers.set(HEADER_INMOBILIARIA, id);

  if (request.nextUrl.pathname.startsWith("/admin")) return actualizarSesion(request, headers);
  return NextResponse.next({ request: { headers } });
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|.*\\.[a-z0-9]+$).*)"],
};
