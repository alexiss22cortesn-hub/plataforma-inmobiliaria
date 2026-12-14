import { ETIQUETA_ESTADO, type Estado } from "@/dominio/estados";

const COLOR: Record<Estado, string> = {
  disponible: "bg-emerald-700 text-white",
  proximamente: "bg-sky-700 text-white",
  reservada: "bg-amber-400 text-amber-950",
  arrendada: "bg-slate-800 text-white",
  vendida: "bg-slate-800 text-white",
};

export function EtiquetaEstado({ estado, className = "" }: { estado: Estado; className?: string }) {
  return (
    <span className={`rounded px-2 py-0.5 text-xs font-semibold ${COLOR[estado]} ${className}`}>
      {ETIQUETA_ESTADO[estado]}
    </span>
  );
}
