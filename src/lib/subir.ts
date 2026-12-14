"use client";
import imageCompression from "browser-image-compression";
import { crearClienteNavegador } from "@/lib/supabase/navegador";

// Compresión en el navegador antes de subir (plan §5.5, ADR-001: sin transformaciones de pago).

type Opciones = { maxLado: number; maxMB: number; onProgress?: (p: number) => void };

/** Comprime a WebP; si el navegador no codifica WebP (Safari), usa JPEG. */
async function comprimir(archivo: File, o: Opciones): Promise<File> {
  const base = {
    maxWidthOrHeight: o.maxLado,
    maxSizeMB: o.maxMB,
    initialQuality: 0.8,
    useWebWorker: false,
    onProgress: o.onProgress,
  };
  const webp = await imageCompression(archivo, { ...base, fileType: "image/webp" });
  return webp.type === "image/webp"
    ? webp
    : imageCompression(archivo, { ...base, fileType: "image/jpeg" });
}

async function dimensiones(f: Blob) {
  const bmp = await createImageBitmap(f);
  const d = { ancho: bmp.width, alto: bmp.height };
  bmp.close();
  return d;
}

const ext = (f: File) => (f.type === "image/webp" ? "webp" : "jpg");

export type Subida = { path: string; path_miniatura: string | null; ancho: number; alto: number };

/**
 * Sube una imagen a medios/{inmobiliaria}/{propiedad}/{uuid}.{ext}.
 * Fotos: 2000 px (~400 KB) + miniatura de 600 px. Panorámicas: 4096 px (límite de textura WebGL), sin miniatura.
 */
export async function comprimirYSubir(
  archivo: File,
  carpeta: string,
  tipo: "foto" | "panoramica",
  onProgress?: (p: number) => void,
): Promise<Subida> {
  const grande = await comprimir(
    archivo,
    tipo === "foto"
      ? { maxLado: 2000, maxMB: 0.38, onProgress }
      : { maxLado: 4096, maxMB: 2, onProgress },
  );
  const mini = tipo === "foto" ? await comprimir(archivo, { maxLado: 600, maxMB: 0.08 }) : null;
  const id = crypto.randomUUID();
  const path = `${carpeta}/${id}.${ext(grande)}`;
  const path_miniatura = mini ? `${carpeta}/${id}-min.${ext(mini)}` : null;

  const storage = crearClienteNavegador().storage.from("medios");
  const opciones = { cacheControl: "31536000", upsert: false };
  const [r1, r2] = await Promise.all([
    storage.upload(path, grande, { ...opciones, contentType: grande.type }),
    mini && path_miniatura
      ? storage.upload(path_miniatura, mini, { ...opciones, contentType: mini.type })
      : null,
  ]);
  if (r1.error || r2?.error) throw new Error((r1.error ?? r2?.error)!.message);
  return { path, path_miniatura, ...(await dimensiones(grande)) };
}
