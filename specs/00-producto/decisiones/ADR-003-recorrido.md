# ADR-003 · Recorrido de la casa sin cámara 360

- Estado: **Aceptada** · 2026-12-12

## Contexto
No hay cámara 360. Se necesita que el cliente conozca la casa sin preguntar, con un esfuerzo de
captura razonable por casa (20 a 30 min).

## Decisión
El recorrido se modela como **ambientes** con **medios**, lo que soporta todas las opciones del
documento sin cambiar el esquema:

| Opción | En la v1 | Cómo se guarda |
|--------|----------|----------------|
| Recorrido guiado: plano con puntos + fotos por ambiente | **Sí, base** | `ambientes` con posición (x, y en %) sobre una imagen de plano; `medios` tipo `foto` por ambiente |
| Video de 60 a 90 s | **Sí** | URL externa (YouTube no listado) o archivo; ver aclaración A-05 |
| Panorámica 360 con celular | **Piloto** en 2 o 3 casas | `medios` tipo `panoramica`, se muestran con **Pannellum** (gratis, sin dependencias de pago) |
| Panorámica con cámara 360 | Futuro | Mismo tipo `panoramica` |
| Escaneo 3D (Gaussian splatting) | Futuro | Nuevo tipo de medio `escena_3d` con URL externa |

Si una propiedad no tiene plano, el recorrido se muestra como lista de ambientes en el orden
estándar: acceso, living, comedor, cocina, dormitorios, baños, patio, otros.

## Consecuencias
- (+) Pasar a cámara 360 o escaneo 3D es agregar un tipo de medio y un visor, no rediseñar.
- (−) El administrador debe ubicar los puntos en el plano a mano (un clic por ambiente).
