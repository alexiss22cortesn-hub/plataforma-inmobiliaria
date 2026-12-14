import "server-only";
import { headers } from "next/headers";
import { cacheLife, cacheTag } from "next/cache";
import { crearClientePublico } from "@/lib/supabase/servidor";
import { HEADER_INMOBILIARIA } from "@/lib/inmobiliaria";
import { POR_PAGINA, type Filtros } from "@/dominio/filtros";
import { aRecorrido } from "@/datos/recorrido";

// Lecturas públicas (RLS como anon). Se cachean con etiquetas `inmobiliaria:{id}` y `propiedad:{codigo}`,
// que las acciones del panel invalidan (RF-031); `cacheLife("hours")` revalida cada hora para que una
// arrendada vencida desaparezca aunque nadie toque el panel (plan §2, ADR-004).

/** Id de la inmobiliaria del dominio (lo fija el proxy). Es dato de la petición: llamar detrás de Suspense. */
export async function inmobiliariaActual(): Promise<string> {
  const id = (await headers()).get(HEADER_INMOBILIARIA);
  if (!id) throw new Error("Sin inmobiliaria: el proxy no resolvió el dominio");
  return id;
}

export async function obtenerInmobiliaria(id: string) {
  "use cache";
  cacheLife("hours");
  cacheTag(`inmobiliaria:${id}`);
  const { data } = await crearClientePublico()
    .from("v_inmobiliaria_publica")
    .select("id, nombre, dominio, whatsapp, logo_path, color_primario, permite_venta, es_demo")
    .eq("id", id)
    .single();
  if (!data) throw new Error("Inmobiliaria no encontrada");
  return data;
}

export type Inmobiliaria = Awaited<ReturnType<typeof obtenerInmobiliaria>>;

const COLUMNAS_TARJETA =
  "codigo, slug, operacion, tipo, titulo, precio, moneda, precio_clp, precio_uf, fecha_uf, valor_uf, gastos_comunes, dormitorios, banos, estacionamientos, acepta_mascotas, comuna_id, comuna, sector, estado, portada";

/** RF-010: página del catálogo filtrada (CA-01.3: por estado y luego la más reciente). */
export async function buscarCatalogo(inmobiliariaId: string, f: Filtros) {
  "use cache";
  cacheLife("hours");
  cacheTag(`inmobiliaria:${inmobiliariaId}`);
  const desde = (f.pagina - 1) * POR_PAGINA;
  const { data, count, error } = await consultaCatalogo(inmobiliariaId, f, COLUMNAS_TARJETA)
    .order("orden_estado")
    .order("publicada_en", { ascending: false })
    .order("codigo", { ascending: false })
    .range(desde, desde + POR_PAGINA - 1);
  if (error && error.code !== "PGRST103") throw error; // PGRST103: página fuera de rango
  return { propiedades: (data ?? []) as unknown as TarjetaCatalogo[], total: count ?? 0 };
}

/** CA-02.4: cuántos resultados daría un filtro, antes de aplicarlo. */
export async function contarCatalogo(inmobiliariaId: string, f: Filtros) {
  "use cache";
  cacheLife("hours");
  cacheTag(`inmobiliaria:${inmobiliariaId}`);
  const { count } = await consultaCatalogo(inmobiliariaId, f, "codigo", true);
  return count ?? 0;
}

function consultaCatalogo(
  inmobiliariaId: string,
  f: Filtros,
  columnas: string,
  soloConteo = false,
) {
  let q = crearClientePublico()
    .from("v_catalogo")
    .select(columnas, { count: "exact", head: soloConteo })
    .eq("inmobiliaria_id", inmobiliariaId)
    .eq("operacion", f.operacion);
  if (f.comuna) q = q.eq("comuna_id", f.comuna);
  if (f.sector) q = q.eq("sector_id", f.sector);
  if (f.tipo) q = q.eq("tipo", f.tipo);
  // CA-02.3: se compara en la moneda del filtro, sin importar en cuál se publicó
  const columnaPrecio = f.moneda === "UF" ? "precio_uf" : "precio_clp";
  if (f.precio_min) q = q.gte(columnaPrecio, f.precio_min);
  if (f.precio_max) q = q.lte(columnaPrecio, f.precio_max);
  if (f.dorm) q = q.gte("dormitorios", f.dorm);
  if (f.banos) q = q.gte("banos", f.banos);
  if (f.estac) q = q.gte("estacionamientos", 1);
  if (f.mascotas) q = q.eq("acepta_mascotas", "si");
  return q;
}

export type TarjetaCatalogo = {
  codigo: number;
  slug: string;
  operacion: "arriendo" | "venta";
  tipo: "casa" | "departamento";
  titulo: string;
  precio: number;
  moneda: "CLP" | "UF";
  precio_clp: number | null;
  precio_uf: number | null;
  gastos_comunes: number | null;
  dormitorios: number;
  banos: number;
  estacionamientos: number;
  acepta_mascotas: "si" | "no" | "consultar";
  comuna: string;
  sector: string | null;
  estado: "proximamente" | "disponible" | "reservada" | "arrendada" | "vendida";
  portada: string | null;
};

/** Comunas con sus sectores, para los filtros. */
export async function listarZonas() {
  "use cache";
  cacheLife("days");
  const supabase = crearClientePublico();
  const [{ data: comunas }, { data: sectores }] = await Promise.all([
    supabase.from("comunas").select("id, nombre").order("nombre"),
    supabase.from("sectores").select("id, comuna_id, nombre").order("nombre"),
  ]);
  return { comunas: comunas ?? [], sectores: sectores ?? [] };
}

/** HU-03: ficha completa de una propiedad visible de esta inmobiliaria, o null. */
export async function obtenerFicha(inmobiliariaId: string, codigo: number) {
  "use cache";
  cacheLife("hours");
  cacheTag(`inmobiliaria:${inmobiliariaId}`, `propiedad:${codigo}`);
  const supabase = crearClientePublico();
  const [{ data: catalogo }, { data: p }] = await Promise.all([
    supabase
      .from("v_catalogo")
      .select(`${COLUMNAS_TARJETA}, fecha_uf, valor_uf, sector_id, publicada_en`)
      .eq("inmobiliaria_id", inmobiliariaId)
      .eq("codigo", codigo)
      .maybeSingle(),
    supabase
      .from("propiedades")
      .select(
        "id, portada_medio_id, descripcion, m2_construidos, m2_terreno, bodega, patio, amoblado, disponible_desde, renta_minima, requiere_aval, meses_garantia, lat_aprox, lng_aprox, estado_desde, actualizado_en, plano_path, video_url, ambientes(id, tipo, nombre, orden, pos_x, pos_y), medios!medios_propiedad_id_fkey(id, ambiente_id, tipo, path, path_miniatura, ancho, alto, orden, creado_en)",
      )
      .eq("inmobiliaria_id", inmobiliariaId)
      .eq("codigo", codigo)
      .order("orden", { referencedTable: "ambientes" })
      .order("orden", { referencedTable: "medios" })
      .order("creado_en", { referencedTable: "medios" })
      .maybeSingle(),
  ]);
  if (!catalogo || !p) return null;
  const { ambientes, medios, plano_path, video_url, portada_medio_id, ...resto } = p;
  const portada = medios.find((m) => m.id === portada_medio_id);
  return {
    ...(catalogo as unknown as TarjetaCatalogo & {
      fecha_uf: string | null;
      valor_uf: number | null;
      comuna_id: number;
      publicada_en: string | null;
    }),
    ...resto,
    portada_grande: portada?.path ?? null,
    recorrido: aRecorrido({ ambientes, medios, plano_path, video_url }),
  };
}

export type Ficha = NonNullable<Awaited<ReturnType<typeof obtenerFicha>>>;

/** CA-03.5: propiedades visibles parecidas (misma comuna y tipo) a una que ya no está disponible. */
export async function sugerencias(inmobiliariaId: string, codigo: number) {
  "use cache";
  cacheLife("hours");
  cacheTag(`inmobiliaria:${inmobiliariaId}`);
  const supabase = crearClientePublico();
  const { data: perfil } = await supabase
    .rpc("perfil_propiedad", { p_codigo: codigo, p_inmobiliaria: inmobiliariaId })
    .maybeSingle();
  let q = supabase
    .from("v_catalogo")
    .select(COLUMNAS_TARJETA)
    .eq("inmobiliaria_id", inmobiliariaId)
    .neq("codigo", codigo)
    .order("orden_estado")
    .order("publicada_en", { ascending: false })
    .limit(3);
  if (perfil) q = q.eq("comuna_id", perfil.comuna_id).eq("tipo", perfil.tipo);
  const { data } = await q;
  return (data ?? []) as unknown as TarjetaCatalogo[];
}

/** RF-061: propiedades visibles para el sitemap. */
export async function listarParaSitemap(inmobiliariaId: string) {
  "use cache";
  cacheLife("hours");
  cacheTag(`inmobiliaria:${inmobiliariaId}`);
  const { data } = await crearClientePublico()
    .from("v_catalogo")
    .select("codigo, slug, publicada_en")
    .eq("inmobiliaria_id", inmobiliariaId);
  return data ?? [];
}

/** Origen del sitio actual ("https://casas.cl"), para URLs absolutas (WhatsApp, metadatos, sitemap). */
export async function origenActual(): Promise<string> {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto =
    h.get("x-forwarded-proto") ??
    (/^(localhost|127\.|\[::1\]|[a-z0-9-]+\.localhost)/.test(host) ? "http" : "https");
  return `${proto}://${host}`;
}
