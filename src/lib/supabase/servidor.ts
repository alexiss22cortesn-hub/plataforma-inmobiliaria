import "server-only";
import { cookies } from "next/headers";
import { io } from "next/cache";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "./tipos";
import { SUPABASE_ANON_KEY, SUPABASE_URL } from "./env";

/** Cliente con la sesión del usuario (panel y Server Actions). RLS se aplica como ese usuario. */
export async function crearClienteServidor() {
  const almacen = await cookies();
  await io(); // el cliente lee la hora (vencimiento del token): solo en la petición, no al prerender
  return createServerClient<Database>(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll: () => almacen.getAll(),
      setAll: (porFijar) => {
        try {
          porFijar.forEach(({ name, value, options }) => almacen.set(name, value, options));
        } catch {
          // Desde un Server Component no se pueden fijar cookies; el proxy refresca la sesión.
        }
      },
    },
  });
}

/** Cliente anónimo sin cookies para lecturas públicas cacheables (RLS como anon). */
export function crearClientePublico() {
  return createClient<Database>(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
