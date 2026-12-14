"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { comprimirYSubir, type Subida } from "@/lib/subir";
import { registrarMedios } from "@/acciones/recorrido";

type Item = {
  id: string;
  archivo: File;
  estado: "espera" | "comprimiendo" | "subiendo" | "listo" | "error";
  avance: number;
  error?: string;
};

const PARALELO = 3;

/** CA-12.1 / CA-12.8: varias fotos a la vez, avance por foto, reintento sin perder las demás. */
export function SubidorFotos(p: {
  carpeta: string;
  propiedadId: string;
  tipo?: "foto" | "panoramica";
  ambienteId?: string;
  multiple?: boolean;
  etiqueta?: string;
  alSubir?: (s: Subida) => Promise<void>; // en vez de registrar como medio (p. ej. el plano)
}) {
  const tipo = p.tipo ?? "foto";
  const [items, setItems] = useState<Item[]>([]);
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const actualizar = (id: string, cambio: Partial<Item>) =>
    setItems((xs) => xs.map((x) => (x.id === id ? { ...x, ...cambio } : x)));

  async function procesar(cola: Item[]) {
    const subidas: Subida[] = [];
    const trabajar = async () => {
      for (let it = cola.shift(); it; it = cola.shift()) {
        const item = it;
        try {
          actualizar(item.id, { estado: "comprimiendo", error: undefined });
          const s = await comprimirYSubir(item.archivo, p.carpeta, tipo, (avance) =>
            actualizar(item.id, { avance }),
          );
          actualizar(item.id, { estado: "subiendo", avance: 100 });
          if (p.alSubir) await p.alSubir(s);
          else subidas.push(s);
          actualizar(item.id, { estado: "listo" });
        } catch (e) {
          actualizar(item.id, {
            estado: "error",
            error: e instanceof Error ? e.message : "Error al subir",
          });
        }
      }
    };
    await Promise.all(Array.from({ length: PARALELO }, trabajar));
    if (subidas.length)
      await registrarMedios(
        p.propiedadId,
        subidas.map((s) => ({ ...s, tipo, ambiente_id: p.ambienteId ?? null })),
      );
    router.refresh();
  }

  function elegir(archivos: FileList | null) {
    if (!archivos?.length) return;
    const nuevos: Item[] = Array.from(archivos).map((archivo) => ({
      id: crypto.randomUUID(),
      archivo,
      estado: "espera",
      avance: 0,
    }));
    setItems((xs) => [...xs.filter((x) => x.estado !== "listo"), ...nuevos]);
    if (input.current) input.current.value = "";
    void procesar([...nuevos]);
  }

  const texto: Record<Item["estado"], string> = {
    espera: "En espera",
    comprimiendo: "Comprimiendo",
    subiendo: "Subiendo",
    listo: "Lista",
    error: "Falló",
  };

  return (
    <div className="flex flex-col gap-2">
      <label className="inline-flex w-fit cursor-pointer items-center gap-2 rounded bg-slate-900 px-3 py-2 text-white">
        {p.etiqueta ?? "Subir fotos"}
        <input
          ref={input}
          type="file"
          accept="image/*"
          multiple={p.multiple ?? true}
          className="sr-only"
          onChange={(e) => elegir(e.target.files)}
        />
      </label>
      {items.length > 0 && (
        <ul className="flex flex-col gap-1 text-sm" aria-live="polite">
          {items.map((x) => (
            <li key={x.id} className="flex items-center gap-2" data-estado={x.estado}>
              <span className="w-40 truncate">{x.archivo.name}</span>
              <progress max={100} value={x.estado === "listo" ? 100 : x.avance} className="w-24" />
              <span>{texto[x.estado]}</span>
              {x.estado === "error" && (
                <button type="button" className="underline" onClick={() => void procesar([x])}>
                  Reintentar
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
