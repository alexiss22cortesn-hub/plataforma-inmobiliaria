import { crearClientePublico } from "@/lib/supabase/servidor";
import { hashIp } from "@/lib/ip";

/** RF-042 / CA-05.3: cuenta un toque al botón de WhatsApp. Sin datos de la persona; la IP solo como hash. */
export async function POST(request: Request) {
  const codigo = Number(new URL(request.url).searchParams.get("codigo"));
  if (!Number.isInteger(codigo) || codigo <= 0) return new Response(null, { status: 400 });
  const { error } = await crearClientePublico().rpc("registrar_contacto", {
    propiedad_codigo: codigo,
    canal: "whatsapp",
    ip_hash: hashIp(request.headers),
  });
  return new Response(null, { status: error ? 429 : 204 });
}
