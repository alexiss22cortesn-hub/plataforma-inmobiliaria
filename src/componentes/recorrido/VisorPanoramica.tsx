"use client";
import { useEffect, useRef } from "react";
import "pannellum/build/pannellum.css";

type Pannellum = { viewer: (el: HTMLElement, cfg: object) => { destroy: () => void } };

/** CA-04.6: panorámica 360 que se gira con el dedo o el mouse. Este módulo se carga solo al abrirla. */
export default function VisorPanoramica({ url }: { url: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let visor: { destroy: () => void } | undefined;
    // @ts-expect-error pannellum no trae tipos; su script define window.pannellum
    import("pannellum/build/pannellum.js").then(() => {
      const p = (window as unknown as { pannellum: Pannellum }).pannellum;
      if (ref.current)
        visor = p.viewer(ref.current, {
          type: "equirectangular",
          panorama: url,
          autoLoad: true,
          showFullscreenCtrl: false,
        });
    });
    return () => visor?.destroy();
  }, [url]);
  return <div ref={ref} className="h-full w-full" data-testid="panoramica" />;
}
