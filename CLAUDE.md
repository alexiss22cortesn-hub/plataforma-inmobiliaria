# Plataforma inmobiliaria

PWA para inmobiliarias (dimensión 1) que luego se activa como marketplace regional (dimensión 2).
Stack: Next.js + Supabase + Vercel. Idioma del producto y de la documentación: español de Chile.

## Proceso: Spec-Driven Development (obligatorio)
- Leer `specs/README.md` y `specs/constitution.md` antes de cualquier trabajo.
- No escribir código sin spec aprobada, plan y tarea (`specs/NNN-*/tasks.md`) que lo pidan.
- Si algo no está en la spec, primero se propone el cambio en la spec; luego el código.
- Cada commit/tarea referencia sus requisitos (`RF-xxx`) y tarea (`T-xxx`).
- Decisiones que afectan a más de una funcionalidad: nuevo ADR en `specs/00-producto/decisiones/`.

## Reglas que no se negocian (resumen de la constitución)
- `inmobiliaria_id` en toda tabla de negocio; RLS activado y probado con dos inmobiliarias.
- La dirección exacta nunca es pública (`propiedades_privado`).
- Nunca usar `service_role` desde código que se ejecute por una petición del usuario.
- Sin scraping de otros portales.
