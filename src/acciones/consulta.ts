"use server";
import { after } from "next/server";
import { headers } from "next/headers";
import { crearClientePublico } from "@/lib/supabase/servidor";
import { esquemaConsulta } from "@/dominio/esquemas";
import { hashIp } from "@/lib/ip";
import { enviarAviso } from "@/lib/correo";

export type EstadoConsulta =
  | {
      ok?: boolean;
      error?: string;
      errores?: Record<string, string[]>;
      valores?: Record<string, string>;
    }
  | undefined;

const TIEMPO_MINIMO_MS = 3000;

/**
 * HU-06 / RF-041: consulta del público. Antispam sin captcha (CA-06.3): campo trampa, tiempo mínimo de
 * llenado y límite por IP (hash) en la base. La escritura es solo por la RPC `registrar_consulta`.
 */
export async function enviarConsulta(_: EstadoConsulta, form: FormData): Promise<EstadoConsulta> {
  const entrada = Object.fromEntries(form) as Record<string, string>;
  const { sitio_web, ...valores } = entrada; // `t` vuelve en valores: el reintento conserva la hora de inicio
  // Trampa: un humano no ve este campo. Se responde "ok" para no darle pistas al robot.
  if (sitio_web) return { ok: true };
  const inicio = Number(valores.t);
  if (!inicio || Date.now() - inicio < TIEMPO_MINIMO_MS)
    return { error: "Espera unos segundos y vuelve a enviar.", valores };

  const c = esquemaConsulta.safeParse(valores);
  if (!c.success)
    return { error: "Revisa los campos marcados", errores: c.error.flatten().fieldErrors, valores };

  const h = await headers();
  const supabase = crearClientePublico();
  const { data: id, error } = await supabase.rpc("registrar_consulta", {
    propiedad_codigo: c.data.codigo,
    nombre: c.data.nombre,
    telefono: c.data.telefono ?? "",
    email: c.data.email ?? "",
    mensaje: c.data.mensaje ?? "",
    consentimiento: c.data.consentimiento,
    ip_hash: hashIp(h),
  });
  if (error) {
    const mensaje =
      error.code === "P0429"
        ? "Recibimos varias consultas desde tu conexión. Intenta más tarde o escríbenos por WhatsApp."
        : error.code === "P0404"
          ? "Esta propiedad ya no está disponible."
          : "No pudimos enviar tu consulta. Intenta de nuevo.";
    return { error: mensaje, valores };
  }

  // CA-06.4: el aviso por correo no bloquea la respuesta al cliente
  const origen = `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}`;
  after(async () => {
    const { data: aviso } = await supabase.rpc("aviso_consulta", { p_consulta: id }).maybeSingle();
    if (aviso?.email_contacto) await enviarAviso(aviso, `${origen}/admin/consultas`);
  });
  return { ok: true };
}
