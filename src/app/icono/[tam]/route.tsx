import { ImageResponse } from "next/og";
import { inmobiliariaActual, obtenerInmobiliaria } from "@/datos/publico";
import { urlMedio } from "@/lib/medios";

/** CA-07.1: ícono de la PWA con el logo de la inmobiliaria (o sus iniciales si aún no sube logo). */
export async function GET(_: Request, { params }: RouteContext<"/icono/[tam]">) {
  const tam = (await params).tam === "512" ? 512 : 192;
  const inm = await obtenerInmobiliaria(await inmobiliariaActual());
  const logo = urlMedio(inm.logo_path);
  const color = inm.color_primario ?? "#1f4e79";
  const iniciales = inm.nombre
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: logo ? "#ffffff" : color,
        color: "#ffffff",
        fontSize: tam * 0.4,
        fontWeight: 700,
      }}
    >
      {logo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={logo}
          alt=""
          width={tam * 0.8}
          height={tam * 0.8}
          style={{ objectFit: "contain" }}
        />
      ) : (
        iniciales
      )}
    </div>,
    { width: tam, height: tam, headers: { "Cache-Control": "public, max-age=86400" } },
  );
}
