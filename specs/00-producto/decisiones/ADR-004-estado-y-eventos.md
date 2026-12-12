# ADR-004 · Estado de la propiedad como máquina de estados con eventos

- Estado: **Aceptada** · 2026-12-12

## Contexto
El valor central del producto es que el cliente vea el estado real sin preguntar. En la v1.5 ese
estado debe llegar a Meta y WhatsApp; en la v2 los avisos de particulares se pausan si nadie los
confirma en 15 días.

## Decisión
- Estados: `proximamente`, `disponible`, `reservada`, `arrendada`, `vendida`
  (`vendida` solo para operación venta, `arrendada` solo para arriendo; lo impone un CHECK).
- Se incluyen los cinco desde la v1 aunque Próximamente se mencione recién en la v1.5: cuesta lo
  mismo y evita una migración.
- Cada cambio de estado lo registra un **trigger** en `eventos_estado` (quién, cuándo, de qué a qué).
  Esa tabla es también la cola de salida (outbox) que en la v1.5 consumirán el feed de Meta y el bot.
- Una propiedad `arrendada`/`vendida` sigue visible N días (configurable por inmobiliaria, propuesta 7)
  con su etiqueta, y luego se oculta sola del catálogo; nunca se borra (queda en el historial).
- Ocultar no requiere un proceso programado: la regla de visibilidad compara `estado_desde` con la fecha actual.

## Consecuencias
- (+) La v1.5 no toca el modelo; solo agrega lectores del estado y de los eventos.
- (+) Historial auditable para métricas (tiempo promedio hasta arrendar).
