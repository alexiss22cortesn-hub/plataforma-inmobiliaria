import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "./tipos";
import { SUPABASE_URL } from "./env";

/**
 * Cliente con service_role: se salta RLS. SOLO para `src/app/api/cron/` (protegido con CRON_SECRET) y
 * scripts de terminal (plan §6, constitución). Una regla de ESLint impide importarlo en otro lugar.
 */
export function crearClienteServicio() {
  const clave = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!clave) throw new Error("Falta SUPABASE_SERVICE_ROLE_KEY");
  return createClient<Database>(SUPABASE_URL, clave, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
