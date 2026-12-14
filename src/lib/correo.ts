// Aviso por correo de consulta nueva (CA-06.4, A-09) con la API HTTP de Resend.
// Sin RESEND_API_KEY (desarrollo) no envía nada: solo lo informa en el registro del servidor.

export type Aviso = {
  email_contacto: string;
  inmobiliaria: string;
  codigo: number | null;
  titulo: string | null;
  nombre: string;
  telefono: string | null;
  email: string | null;
  mensaje: string | null;
};

/** Asunto y texto del correo. Texto plano: nada del cliente se interpreta como HTML. */
export function armarAviso(a: Aviso, urlPanel: string) {
  const propiedad = a.codigo ? `#${a.codigo} ${a.titulo ?? ""}`.trim() : "una propiedad";
  return {
    asunto: `Nueva consulta por ${propiedad}`,
    texto: [
      `${a.nombre} dejó una consulta por ${propiedad}.`,
      "",
      a.telefono ? `Teléfono: ${a.telefono}` : null,
      a.email ? `Correo: ${a.email}` : null,
      a.mensaje ? `Mensaje: ${a.mensaje}` : null,
      "",
      `Revísala en el panel: ${urlPanel}`,
    ]
      .filter((l) => l !== null)
      .join("\n"),
  };
}

export async function enviarAviso(a: Aviso, urlPanel: string, fetcher: typeof fetch = fetch) {
  const clave = process.env.RESEND_API_KEY;
  const { asunto, texto } = armarAviso(a, urlPanel);
  if (!clave) {
    console.info(`[correo desactivado] ${asunto} → ${a.email_contacto}`);
    return false;
  }
  const r = await fetcher("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${clave}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.CORREO_REMITENTE ?? "Avisos <avisos@example.com>",
      to: [a.email_contacto],
      subject: asunto,
      text: texto,
      ...(a.email ? { reply_to: a.email } : {}),
    }),
  });
  if (!r.ok) console.error(`No se pudo enviar el aviso de consulta (${r.status})`);
  return r.ok;
}
