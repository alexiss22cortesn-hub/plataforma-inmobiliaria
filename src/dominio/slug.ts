// URL de la ficha: "{codigo}-{slug}", ej. "123-casa-3d2b-centro" (CA-03.3). El código identifica.

export function slugificar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** { tipo: "casa", dormitorios: 3, banos: 2, lugar: "Sector Norte" } → "casa-3d2b-sector-norte" */
export function slugPropiedad(p: {
  tipo: string;
  dormitorios: number;
  banos: number;
  lugar: string;
}): string {
  return slugificar(`${p.tipo} ${p.dormitorios}d${p.banos}b ${p.lugar}`);
}

export function rutaFicha(codigo: number, slug: string): string {
  return `/propiedades/${codigo}-${slug}`;
}

/** "123-casa-3d2b-centro" → { codigo: 123, slug: "casa-3d2b-centro" }; inválido → null */
export function parsearSlugFicha(param: string): { codigo: number; slug: string } | null {
  const m = /^(\d{1,9})(?:-(.*))?$/.exec(param);
  return m ? { codigo: Number(m[1]), slug: m[2] ?? "" } : null;
}
