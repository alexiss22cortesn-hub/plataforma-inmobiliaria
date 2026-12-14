// Contacto por WhatsApp (HU-05, RF-040). Lógica pura.

/** CA-05.1: "Hola, me interesa la propiedad código {codigo}: {url de la ficha}" */
export function mensajePropiedad(codigo: number, url: string): string {
  return `Hola, me interesa la propiedad código ${codigo}: ${url}`;
}

/** https://wa.me/{numero}?text=... (numero solo dígitos, con código de país). */
export function enlaceWhatsApp(numero: string, mensaje: string): string {
  return `https://wa.me/${numero.replace(/\D/g, "")}?text=${encodeURIComponent(mensaje)}`;
}

/** Teléfono escrito por un cliente → número para wa.me. Celular chileno de 9 dígitos → 569XXXXXXXX. */
export function numeroWhatsApp(telefono: string): string | null {
  const d = telefono.replace(/\D/g, "");
  if (/^9\d{8}$/.test(d)) return `56${d}`;
  if (/^569\d{8}$/.test(d)) return d;
  return d.length >= 8 && d.length <= 15 ? d : null;
}
