import { Suspense } from "react";
import type { Metadata } from "next";
import { inmobiliariaActual, obtenerInmobiliaria } from "@/datos/publico";

export const metadata: Metadata = { title: "Política de privacidad" };

/** T-064 / RNF-04 / A-12: texto provisional; el definitivo llega tras la asesoría legal (antes del piloto). */
export default function Privacidad() {
  return (
    <main className="prose max-w-2xl">
      <p className="rounded bg-amber-100 p-2 text-sm text-amber-950" data-testid="borrador-legal">
        Borrador: este texto está pendiente de revisión legal.
      </p>
      <h1 className="text-2xl font-semibold">Política de privacidad</h1>
      <Suspense fallback={null}>
        <Responsable />
      </Suspense>
      <h2 className="mt-4 text-lg font-semibold">Qué datos pedimos y para qué</h2>
      <p>
        Cuando dejas una consulta pedimos tu nombre, un teléfono o un correo y, si quieres, un
        mensaje. Los usamos solo para responder tu consulta sobre la propiedad que elegiste. No los
        vendemos ni los usamos para publicidad.
      </p>
      <h2 className="mt-4 text-lg font-semibold">Qué no guardamos</h2>
      <p>
        No guardamos tu dirección IP: solo una huella cifrada que sirve para frenar envíos
        automáticos y que se borra en un día. Cuando tocas el botón de WhatsApp contamos el toque,
        sin ningún dato tuyo. No usamos herramientas de analítica ni publicidad de terceros.
      </p>
      <h2 className="mt-4 text-lg font-semibold">Cuánto tiempo los conservamos</h2>
      <p>Una vez atendida tu consulta, se elimina automáticamente a los 12 meses.</p>
      <h2 className="mt-4 text-lg font-semibold">Tus derechos</h2>
      <p>
        Puedes pedir ver, corregir o eliminar tus datos en cualquier momento escribiendo a la
        inmobiliaria por los mismos medios de contacto del sitio. Eliminaremos tu consulta sin
        pedirte explicaciones.
      </p>
      <h2 className="mt-4 text-lg font-semibold">Quién trata los datos</h2>
      <p>
        La inmobiliaria es la responsable de tus datos. La plataforma que aloja este sitio los
        procesa por encargo de la inmobiliaria, solo para el fin descrito aquí (Ley 19.628 y Ley
        21.719 sobre protección de datos personales).
      </p>
    </main>
  );
}

async function Responsable() {
  const inm = await obtenerInmobiliaria(await inmobiliariaActual());
  return <p>Este sitio pertenece a {inm.nombre}.</p>;
}
