// Video del recorrido: link de YouTube (no listado), A-05 / CA-12.5

/** Id del video de un link de YouTube (watch, youtu.be, shorts, embed). Otro link → null. */
export function idYouTube(url: string): string | null {
  let u: URL;
  try {
    u = new URL(url.trim());
  } catch {
    return null;
  }
  const host = u.hostname.replace(/^(www\.|m\.)/, "");
  const id =
    host === "youtu.be"
      ? u.pathname.slice(1)
      : host === "youtube.com" || host === "youtube-nocookie.com"
        ? u.pathname === "/watch"
          ? u.searchParams.get("v")
          : /^\/(shorts|embed|live)\/([^/]+)/.exec(u.pathname)?.[2]
        : null;
  return id && /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
}
