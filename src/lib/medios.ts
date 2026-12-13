import { SUPABASE_URL } from "@/lib/supabase/env";

/** URL pública de un archivo del bucket `medios` (lectura pública, rutas con UUID). */
export function urlMedio(path: string | null | undefined): string | null {
  return path ? `${SUPABASE_URL}/storage/v1/object/public/medios/${path}` : null;
}
