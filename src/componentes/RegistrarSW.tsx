"use client";
import { useEffect } from "react";

/** Registra el service worker en producción (en desarrollo estorbaría la recarga en caliente). */
export function RegistrarSW() {
  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator)
      navigator.serviceWorker.register("/sw.js").catch(() => {});
  }, []);
  return null;
}
