import "server-only";
import { createHash } from "node:crypto";

/**
 * Hash de la IP con sal (RF-041, RNF-04): sirve para limitar la frecuencia sin guardar la IP en claro.
 * `SAL_IP` es secreta en producción (ver specs/00-producto/operacion.md).
 */
export function hashIp(h: Headers): string {
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "desconocida";
  const sal = process.env.SAL_IP ?? "sal-solo-desarrollo";
  return createHash("sha256").update(`${sal}:${ip}`).digest("hex");
}
