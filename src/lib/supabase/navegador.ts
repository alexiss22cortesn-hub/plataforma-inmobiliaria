import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "./tipos";
import { SUPABASE_ANON_KEY, SUPABASE_URL } from "./env";

/** Cliente del navegador (subida de fotos al storage con la sesión del admin). */
export function crearClienteNavegador() {
  return createBrowserClient<Database>(SUPABASE_URL, SUPABASE_ANON_KEY);
}
