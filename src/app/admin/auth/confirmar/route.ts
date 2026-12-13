import { NextResponse, type NextRequest } from "next/server";
import { crearClienteServidor } from "@/lib/supabase/servidor";

/** Recibe el enlace de recuperación (PKCE: ?code=...) y abre la sesión antes de cambiar la clave. */
export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const siguiente = url.searchParams.get("siguiente")?.startsWith("/admin")
    ? url.searchParams.get("siguiente")!
    : "/admin";
  const code = url.searchParams.get("code");
  if (code) {
    const supabase = await crearClienteServidor();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(siguiente, url));
  }
  return NextResponse.redirect(new URL("/admin/login?error=enlace", url));
}
