"use client";
import { useEffect, useRef, useState } from "react";
import "leaflet/dist/leaflet.css";

const CURICO: [number, number] = [-34.9828, -71.2394];

/** Punto exacto de la propiedad (privado, ADR-005): tocar el mapa mueve el marcador. Leaflet + OSM. */
export function SelectorPunto(p: { lat?: number; lng?: number; error?: string }) {
  const contenedor = useRef<HTMLDivElement>(null);
  const [punto, setPunto] = useState(
    p.lat != null && p.lng != null ? { lat: p.lat, lng: p.lng } : null,
  );

  useEffect(() => {
    let mapa: import("leaflet").Map | undefined;
    import("leaflet").then((L) => {
      if (!contenedor.current) return;
      mapa = L.map(contenedor.current).setView(
        punto ? [punto.lat, punto.lng] : CURICO,
        punto ? 16 : 13,
      );
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "© OpenStreetMap",
        maxZoom: 19,
      }).addTo(mapa);
      const marcador = L.circleMarker(punto ? [punto.lat, punto.lng] : CURICO, { radius: 9 });
      if (punto) marcador.addTo(mapa);
      mapa.on("click", (e) => {
        marcador.setLatLng(e.latlng).addTo(mapa!);
        setPunto({ lat: e.latlng.lat, lng: e.latlng.lng });
      });
    });
    return () => {
      mapa?.remove();
    };
    // el mapa se crea una vez; los clics actualizan el estado
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="flex flex-col gap-1 text-sm">
      <span>Punto exacto en el mapa (privado; se publica una zona aproximada)</span>
      <div ref={contenedor} className="h-64 w-full rounded border" data-testid="mapa" />
      <input type="hidden" name="lat" value={punto?.lat ?? ""} />
      <input type="hidden" name="lng" value={punto?.lng ?? ""} />
      <span className="text-slate-500">
        {punto
          ? `${punto.lat.toFixed(5)}, ${punto.lng.toFixed(5)}`
          : "Toca el mapa para marcar la propiedad"}
      </span>
      {p.error && <span className="text-red-700">{p.error}</span>}
    </div>
  );
}
