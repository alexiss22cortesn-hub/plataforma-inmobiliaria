# ADR-002 · Multi-inmobiliaria con `inmobiliaria_id` y RLS

- Estado: **Aceptada** · 2026-12-12

## Contexto
La v1 sirve a una inmobiliaria, pero la v2 junta varias inmobiliarias, particulares y un operador
en la misma base. Reescribir el modelo después es el mayor riesgo técnico del plan.

## Decisión
- Una sola base, esquema compartido. Toda tabla de negocio lleva `inmobiliaria_id uuid not null`.
- La pertenencia de un usuario a una inmobiliaria se guarda en `miembros (user_id, inmobiliaria_id, rol)`,
  que admite que un usuario pertenezca a varias (necesario para operador y superadministrador en v2).
- Las políticas RLS usan funciones `security definer` (`es_miembro(inmobiliaria_id)`) en vez de
  repetir subconsultas.
- En la v1 el sitio público resuelve la inmobiliaria por dominio (`inmobiliarias.dominio`), con una
  variable de entorno como respaldo para desarrollo.
- El código de propiedad (`codigo`, ej. "123") es único en toda la plataforma, para que siga siendo
  único cuando las propiedades aparezcan juntas en el portal.

## Consecuencias
- (+) La dimensión 2 se activa agregando roles y políticas, sin migrar datos.
- (−) Toda prueba de RLS debe crear al menos dos inmobiliarias para comprobar el aislamiento.
