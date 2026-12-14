"use client";
import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";

/**
 * RF-021 / CA-03.2: zona aproximada (círculo de 300 m alrededor del punto ya desplazado en la base).
 * Leaflet se descarga recién cuando el mapa entra en pantalla.
 */
export function MapaAproximado({ lat, lng }: { lat: number; lng: number }) {
  const contenedor = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = contenedor.current;
    if (!el) return;
    let mapa: import("leaflet").Map | undefined;
    let cancelado = false;
    const observador = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        observador.disconnect();
        import("leaflet").then((L) => {
          if (cancelado) return;
          mapa = L.map(el, { scrollWheelZoom: false }).setView([lat, lng], 15);
          L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
            attribution: "© OpenStreetMap",
            maxZoom: 17,
          }).addTo(mapa);
          L.circle([lat, lng], { radius: 300, color: "#1f4e79", fillOpacity: 0.15 }).addTo(mapa);
        });
      },
      { rootMargin: "200px" },
    );
    observador.observe(el);
    return () => {
      cancelado = true;
      observador.disconnect();
      mapa?.remove();
    };
  }, [lat, lng]);

  return (
    <div
      ref={contenedor}
      className="z-0 h-64 w-full rounded-lg border bg-slate-200"
      role="img"
      aria-label="Mapa con la zona aproximada de la propiedad"
      data-testid="mapa-aproximado"
    />
  );
}
