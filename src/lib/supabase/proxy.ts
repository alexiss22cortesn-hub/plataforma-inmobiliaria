import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "./tipos";
import { SUPABASE_ANON_KEY, SUPABASE_URL } from "./env";

/** Refresca la sesión del admin en cada petición al panel y devuelve la respuesta con cookies al día. */
export async function actualizarSesion(request: NextRequest, headers: Headers) {
  let respuesta = NextResponse.next({ request: { headers } });
  const supabase = createServerClient<Database>(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (porFijar, encabezados) => {
        porFijar.forEach(({ name, value }) => request.cookies.set(name, value));
        headers.set("cookie", request.cookies.toString());
        respuesta = NextResponse.next({ request: { headers } });
        porFijar.forEach(({ name, value, options }) => respuesta.cookies.set(name, value, options));
        Object.entries(encabezados ?? {}).forEach(([k, v]) => respuesta.headers.set(k, v));
      },
    },
  });
  await supabase.auth.getUser();
  return respuesta;
}
