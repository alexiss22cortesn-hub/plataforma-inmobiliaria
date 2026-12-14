// T-081 / T-082 · Restaura la inmobiliaria de demostración (HU-17, RF-070): borra sus datos y los vuelve a cargar
// desde supabase/demo/demo.json, con fotos de supabase/demo/fotos/ (o imágenes de relleno si aún no hay).
// Usa service_role: se ejecuta SOLO desde la terminal (plan §5.6), nunca desde la app.
//
//   npm run demo:restaurar
//
// Variables: NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY (en local se obtiene de `supabase status`),
// DEMO_CLAVE (clave del admin demo; obligatoria fuera de local), DEMO_DOMINIO (por defecto demo.localhost).

import { execSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import sharp from "sharp";
import { ambientesEstandar } from "../src/dominio/ambientes.ts";
import { slugPropiedad } from "../src/dominio/slug.ts";

const RAIZ = join(import.meta.dirname, "..");
const DEMO = JSON.parse(readFileSync(join(RAIZ, "supabase/demo/demo.json"), "utf8"));
const CARPETA_FOTOS = join(RAIZ, "supabase/demo/fotos");

const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "http://127.0.0.1:56321";
const local = /127\.0\.0\.1|localhost/.test(url);
const clave = process.env.SUPABASE_SERVICE_ROLE_KEY ?? (local ? claveLocal() : undefined);
if (!clave) throw new Error("Falta SUPABASE_SERVICE_ROLE_KEY");
const claveDemo = process.env.DEMO_CLAVE ?? (local ? "clave-demo-123" : undefined);
if (!claveDemo) throw new Error("Falta DEMO_CLAVE (clave del administrador demo)");
const dominio = process.env.DEMO_DOMINIO ?? "demo.localhost";

const db = createClient(url, clave, { auth: { persistSession: false, autoRefreshToken: false } });
const inmId: string = DEMO.inmobiliaria.id;

function claveLocal(): string | undefined {
  const salida = execSync("npx supabase status -o env", { cwd: RAIZ, encoding: "utf8" });
  return /^SERVICE_ROLE_KEY="?([^"\n]+)"?/m.exec(salida)?.[1];
}

function ok<R extends { data: unknown; error: { message: string } | null }>(
  r: R,
  que: string,
): NonNullable<R["data"]> {
  if (r.error) throw new Error(`${que}: ${r.error.message}`);
  return r.data as NonNullable<R["data"]>;
}

async function borrarTodo() {
  ok(await db.from("consultas").delete().eq("inmobiliaria_id", inmId), "borrar consultas");
  ok(await db.from("propiedades").delete().eq("inmobiliaria_id", inmId), "borrar propiedades");
  const storage = db.storage.from("medios");
  const carpetas = ok(await storage.list(inmId, { limit: 1000 }), "listar storage") ?? [];
  for (const c of carpetas) {
    const archivos = ok(await storage.list(`${inmId}/${c.name}`, { limit: 1000 }), "listar") ?? [];
    if (archivos.length)
      ok(await storage.remove(archivos.map((a) => `${inmId}/${c.name}/${a.name}`)), "borrar fotos");
  }
}

async function asegurarInmobiliariaYAdmin() {
  const { id, ...resto } = DEMO.inmobiliaria;
  ok(
    await db
      .from("inmobiliarias")
      .upsert({ id, ...resto, dominio, whatsapp: process.env.DEMO_WHATSAPP ?? resto.whatsapp }),
    "inmobiliaria demo",
  );
  const email: string = DEMO.admin.email;
  const usuarios = ok(await db.auth.admin.listUsers({ perPage: 1000 }), "listar usuarios").users;
  let usuario = usuarios.find((u) => u.email === email);
  if (usuario) {
    ok(await db.auth.admin.updateUserById(usuario.id, { password: claveDemo }), "clave admin demo");
  } else {
    usuario = ok(
      await db.auth.admin.createUser({ email, password: claveDemo, email_confirm: true }),
      "crear admin demo",
    ).user!;
  }
  ok(
    await db.from("miembros").upsert({ user_id: usuario.id, inmobiliaria_id: inmId }),
    "membresía demo",
  );
}

const COLORES: Record<string, [string, string]> = {
  acceso: ["#8d6e63", "#d7ccc8"],
  living: ["#5d7f99", "#cfe0ec"],
  comedor: ["#7a6a53", "#e6dccb"],
  cocina: ["#5f8a6b", "#d5e8d9"],
  dormitorio: ["#6f6a99", "#dcd9ef"],
  bano: ["#4f8c8c", "#d2ecec"],
  patio: ["#4e7d3a", "#d4e8c7"],
  otro: ["#777777", "#e0e0e0"],
};

/** Imagen de relleno (mientras no haya fotos reales en supabase/demo/fotos/, T-080). */
function relleno(tipo: string, nombre: string, n: number) {
  const [a, b] = COLORES[tipo] ?? COLORES.otro;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1200">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${b}"/><stop offset="1" stop-color="${a}"/></linearGradient></defs>
    <rect width="1600" height="1200" fill="url(#g)"/>
    <rect x="${200 + n * 40}" y="420" width="560" height="420" fill="#ffffff" opacity="0.35"/>
    <rect x="900" y="300" width="420" height="300" fill="#ffffff" opacity="0.25"/>
    <text x="800" y="1000" font-family="sans-serif" font-size="96" fill="#ffffff" text-anchor="middle">${nombre}</text>
    <text x="800" y="1100" font-family="sans-serif" font-size="48" fill="#ffffff" text-anchor="middle" opacity="0.85">Imagen de ejemplo</text>
  </svg>`;
  return Buffer.from(svg);
}

/** Fotos propias de la propiedad n: supabase/demo/fotos/{n}/{ambiente}-*.jpg (ej. "living-1.jpg", "dormitorio-2-a.jpg"). */
function fotosReales(n: number, clave: string): string[] {
  const dir = join(CARPETA_FOTOS, String(n));
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => /\.(jpe?g|png|webp)$/i.test(f) && f.toLowerCase().startsWith(`${clave}-`))
    .sort()
    .map((f) => join(dir, f));
}

/** Fotos de ejemplo por tipo (supabase/demo/fotos/{carpeta}/*.jpg, CC0: ver LICENCIAS.md). */
function delTipo(carpeta: string): string[] {
  const dir = join(CARPETA_FOTOS, carpeta);
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => /\.(jpe?g|png|webp)$/i.test(f))
    .sort()
    .map((f) => join(dir, f));
}

/** Carpeta de ejemplos para un ambiente: el acceso de un departamento muestra el edificio. */
const CARPETA_POR_TIPO: Record<string, string> = {
  living: "living",
  comedor: "comedor",
  cocina: "cocina",
  dormitorio: "dormitorio",
  bano: "bano",
  patio: "patio",
};

/**
 * Fotos de un ambiente: primero las propias de la propiedad n; si no hay, las de ejemplo del tipo, rotando
 * según la propiedad y el número del ambiente (Dormitorio 2 ≠ Dormitorio 1); si tampoco hay, una de relleno.
 */
function fotosDe(
  n: number,
  tipoPropiedad: string,
  a: { tipo: string; nombre: string; orden: number },
  clave: string,
) {
  const propias = fotosReales(n, clave);
  if (propias.length) return propias;
  const carpeta =
    a.tipo === "acceso"
      ? tipoPropiedad === "departamento"
        ? "edificio"
        : "fachada"
      : CARPETA_POR_TIPO[a.tipo];
  const pool = carpeta ? delTipo(carpeta) : [];
  if (!pool.length) return [relleno(a.tipo, a.nombre, a.orden % 5)];
  const numero = Number(/\d+$/.exec(a.nombre)?.[0] ?? 1);
  const i = (n + numero - 1) % pool.length;
  // el living lleva dos fotos para que la galería se vea más completa
  return a.tipo === "living" && pool.length > 1
    ? [pool[i], pool[(i + 1) % pool.length]]
    : [pool[i]];
}

async function subir(origen: Buffer | string, carpeta: string) {
  const id = randomUUID();
  const [grande, mini] = await Promise.all([
    sharp(origen)
      .rotate()
      .resize(2000, 2000, { fit: "inside" })
      .webp({ quality: 80 })
      .toBuffer({ resolveWithObject: true }),
    sharp(origen).rotate().resize(600, 600, { fit: "inside" }).webp({ quality: 75 }).toBuffer(),
  ]);
  const path = `${carpeta}/${id}.webp`;
  const path_miniatura = `${carpeta}/${id}-min.webp`;
  const storage = db.storage.from("medios");
  const opciones = { contentType: "image/webp", cacheControl: "31536000", upsert: true };
  ok(await storage.upload(path, grande.data, opciones), "subir foto");
  ok(await storage.upload(path_miniatura, mini, opciones), "subir miniatura");
  return { path, path_miniatura, ancho: grande.info.width, alto: grande.info.height };
}

async function cargarPropiedades() {
  const comunas = ok(await db.from("comunas").select("id, nombre"), "comunas") as {
    id: number;
    nombre: string;
  }[];
  let n = 0;
  for (const p of DEMO.propiedades) {
    n++;
    const { estado, direccion, lat, lng, ...datos } = p;
    const lugar = comunas.find((c) => c.id === p.comuna_id)!.nombre;
    const creada = ok(
      await db
        .rpc("guardar_propiedad", {
          datos: { ...datos, inmobiliaria_id: inmId, slug: slugPropiedad({ ...p, lugar }) },
          privado: { direccion_exacta: direccion, lat, lng },
        })
        .single(),
      `propiedad ${n}`,
    ) as { id: string; codigo: number };

    const ambientes = ok(
      await db
        .from("ambientes")
        .insert(
          ambientesEstandar(p.dormitorios, p.banos, p.patio).map((a) => ({
            ...a,
            inmobiliaria_id: inmId,
            propiedad_id: creada.id,
          })),
        )
        .select("id, tipo, nombre, orden"),
      "ambientes",
    ) as { id: string; tipo: string; nombre: string; orden: number }[];

    const carpeta = `${inmId}/${creada.id}`;
    let portada: string | null = null;
    for (const a of ambientes) {
      const clave = a.nombre
        .normalize("NFD")
        .replace(/[̀-ͯ]/g, "")
        .toLowerCase()
        .replace(/\s+/g, "-");
      const origenes = fotosDe(n, p.tipo, a, clave);
      for (const [i, origen] of origenes.entries()) {
        const s = await subir(origen, carpeta);
        const medio = ok(
          await db
            .from("medios")
            .insert({
              ...s,
              inmobiliaria_id: inmId,
              propiedad_id: creada.id,
              ambiente_id: a.id,
              orden: i,
            })
            .select("id")
            .single(),
          "medio",
        ) as { id: string };
        if (!portada && a.tipo === "acceso") portada = medio.id;
      }
    }
    ok(
      await db
        .from("propiedades")
        .update({ estado, publicada: true, portada_medio_id: portada })
        .eq("id", creada.id),
      "publicar",
    );
    console.log(`  #${creada.codigo} ${p.titulo}`);
    codigos.push({ id: creada.id, titulo: p.titulo });
  }
}

const codigos: { id: string; titulo: string }[] = [];

/** Consultas ficticias para que el panel se vea en uso (CA-17.3: nombres y contactos inventados). */
async function cargarConsultas() {
  const ahora = Date.now();
  const filas = (DEMO.consultas ?? []).map(
    (c: {
      propiedad: number;
      nombre: string;
      telefono?: string;
      email?: string;
      mensaje?: string;
      horas: number;
      atendida?: boolean;
    }) => {
      const creado = new Date(ahora - c.horas * 3_600_000).toISOString();
      return {
        inmobiliaria_id: inmId,
        propiedad_id: codigos[c.propiedad - 1].id,
        nombre: c.nombre,
        telefono: c.telefono ?? null,
        email: c.email ?? null,
        mensaje: c.mensaje ?? null,
        consentimiento: true,
        creado_en: creado,
        atendida: Boolean(c.atendida),
        atendida_en: c.atendida ? new Date(ahora - (c.horas - 2) * 3_600_000).toISOString() : null,
      };
    },
  );
  if (filas.length) ok(await db.from("consultas").insert(filas), "consultas");
}

console.log(`Restaurando demo en ${url} (dominio ${dominio})…`);
await asegurarInmobiliariaYAdmin();
await borrarTodo();
await cargarPropiedades();
await cargarConsultas();
console.log(`Listo. Admin demo: ${DEMO.admin.email}`);
