"use client";
import { enlaceWhatsApp } from "@/dominio/contacto";

/** HU-05: abre WhatsApp con el mensaje prellenado; fijo abajo en móvil (CA-05.2) y cuenta el toque (CA-05.3). */
export function BotonWhatsApp(p: { numero: string; mensaje: string; codigo: number }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-10 border-t bg-white p-3 sm:static sm:border-0 sm:bg-transparent sm:p-0">
      <a
        href={enlaceWhatsApp(p.numero, p.mensaje)}
        target="_blank"
        rel="noopener"
        onClick={() => navigator.sendBeacon?.(`/api/contacto?codigo=${p.codigo}`)}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#1f7a43] px-4 py-3 text-lg font-semibold text-white"
      >
        Escribir por WhatsApp
      </a>
    </div>
  );
}
