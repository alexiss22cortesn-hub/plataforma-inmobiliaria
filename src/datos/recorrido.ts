import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/tipos";
import type { TipoAmbiente } from "@/dominio/ambientes";
import { urlMedio } from "@/lib/medios";

type Cliente = SupabaseClient<Database>;

/** Propiedad con ambientes y medios, para el editor del panel (solo la inmobiliaria del admin). */
export async function obtenerRecorridoPanel(supabase: Cliente, inmobiliariaId: string, id: string) {
  const { data } = await supabase
    .from("propiedades")
    .select(
      "id, codigo, titulo, dormitorios, banos, patio, plano_path, video_url, portada_medio_id, ambientes(id, tipo, nombre, orden, pos_x, pos_y), medios!medios_propiedad_id_fkey(id, ambiente_id, tipo, path, path_miniatura, ancho, alto, orden, creado_en)",
    )
    .eq("id", id)
    .eq("inmobiliaria_id", inmobiliariaId)
    .order("orden", { referencedTable: "ambientes" })
    .order("orden", { referencedTable: "medios" })
    .order("creado_en", { referencedTable: "medios" })
    .maybeSingle();
  return data;
}

export type DatosRecorridoPanel = NonNullable<Awaited<ReturnType<typeof obtenerRecorridoPanel>>>;

/** Forma que consume el componente público Recorrido (RF-022). Ambientes sin fotos ni panorámica no se muestran. */
export type Recorrido = {
  plano: string | null;
  video: string | null;
  ambientes: {
    id: string;
    nombre: string;
    tipo: TipoAmbiente;
    pos: { x: number; y: number } | null;
    fotos: { url: string; miniatura: string; ancho: number | null; alto: number | null }[];
    panoramica: string | null;
  }[];
};

type Medio = DatosRecorridoPanel["medios"][number];

const aFoto = (m: Medio) => ({
  url: urlMedio(m.path)!,
  miniatura: urlMedio(m.path_miniatura ?? m.path)!,
  ancho: m.ancho,
  alto: m.alto,
});

export function aRecorrido(
  d: Pick<DatosRecorridoPanel, "plano_path" | "video_url" | "ambientes" | "medios">,
): Recorrido {
  // Fotos sin ambiente asignado: se muestran al final como "Otras fotos" para no perderlas.
  const sueltas = d.medios.filter((m) => m.tipo === "foto" && !m.ambiente_id).map(aFoto);
  const otras: Recorrido["ambientes"] = sueltas.length
    ? [
        {
          id: "otras-fotos",
          nombre: "Otras fotos",
          tipo: "otro",
          pos: null,
          fotos: sueltas,
          panoramica: null,
        },
      ]
    : [];
  return {
    plano: urlMedio(d.plano_path),
    video: d.video_url,
    ambientes: d.ambientes
      .map((a) => {
        const propios = d.medios.filter((m) => m.ambiente_id === a.id);
        const pano = propios.find((m) => m.tipo === "panoramica");
        return {
          id: a.id,
          nombre: a.nombre,
          tipo: a.tipo,
          pos:
            a.pos_x != null && a.pos_y != null ? { x: Number(a.pos_x), y: Number(a.pos_y) } : null,
          fotos: propios.filter((m) => m.tipo === "foto").map(aFoto),
          panoramica: pano ? urlMedio(pano.path) : null,
        };
      })
      .filter((a) => a.fotos.length > 0 || a.panoramica)
      .concat(otras),
  };
}
