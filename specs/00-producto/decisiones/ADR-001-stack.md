# ADR-001 · Stack: Next.js (PWA) + Supabase + Vercel

- Estado: **Aceptada** · 2026-12-12

## Contexto
Equipo de dos personas, sin servidores propios. Se necesita: páginas públicas indexables por Google
(una por casa), panel con login, almacenamiento de fotos, permisos por rol e inmobiliaria, y que el
cliente no descargue nada.

## Decisión
- **Next.js (App Router, TypeScript estricto)** como PWA. Páginas públicas renderizadas en servidor
  con caché y revalidación bajo demanda; panel en rutas protegidas.
- **Supabase**: Postgres, Auth (login del administrador), Storage (fotos) y RLS.
- **Vercel** para hosting.
- Migraciones SQL versionadas en el repo con Supabase CLI (`supabase/migrations`).

## Consecuencias
- (+) Un solo lenguaje (TypeScript + SQL), costo inicial cercano a cero, SEO resuelto.
- (+) RLS permite cumplir la constitución IV sin backend propio.
- (−) Dependencia de dos proveedores; mitigada porque Postgres y Next.js son estándar y portables.
- (−) Plan gratuito de Supabase: 1 GB de storage, 50 MB por archivo, proyecto se pausa tras inactividad.
  Para producción se asume plan Pro (≈ USD 25/mes). Las transformaciones de imagen de Supabase son de pago:
  por eso las fotos se comprimen en el navegador antes de subir (ver plan v1).
