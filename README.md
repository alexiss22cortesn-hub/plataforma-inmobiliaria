# Plataforma inmobiliaria

PWA para inmobiliarias (catálogo, ficha con recorrido y panel) que luego se activa como marketplace regional.
Next.js 16 + Supabase + Vercel. Se desarrolla con **Spec-Driven Development**: empieza por [`specs/README.md`](specs/README.md).

## Arrancar en local

Requisitos: Node 24, Docker Desktop encendido.

```bash
npm install
npx supabase start            # base local (puertos 56320–56329) con migraciones y datos de prueba
cp .env.example .env.local    # completar con los valores de `npx supabase status`
npm run dev                   # http://localhost:3000  ·  panel: /admin/login
```

Usuarios de prueba (solo locales): `admin-a@ejemplo.cl` / `admin-b@ejemplo.cl`, clave `clave-dev-123`.
Sitios locales: http://localhost:3000 (inmobiliaria A), http://b.localhost:3000 (B, marcada como demo) y, tras
`npm run demo:restaurar`, http://demo.localhost:3000.

## Comandos

| Comando                                           | Qué hace                                                                                        |
| ------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `npm run lint` · `npm run typecheck` · `npm test` | Lint, tipos y pruebas unitarias (Vitest)                                                        |
| `npm run db:reset`                                | Recrea la base local con migraciones y seed                                                     |
| `npm run db:test`                                 | Pruebas de la base (pgTAP: RLS, estados, RPC)                                                   |
| `npm run db:tipos`                                | Regenera `src/lib/supabase/tipos.ts` tras cambiar la base                                       |
| `npm run build && npm run e2e`                    | Pruebas de punta a punta (Playwright, móvil y escritorio)                                       |
| `npm run demo:restaurar`                          | Carga o restaura la demo (http://demo.localhost:3000, admin `admin@demo.cl` / `clave-demo-123`) |

## Documentos clave

- Proceso y estado: [`specs/README.md`](specs/README.md) · Principios: [`specs/constitution.md`](specs/constitution.md)
- Variables de entorno, secretos, credenciales, privacidad y checklist de producción: [`specs/00-producto/operacion.md`](specs/00-producto/operacion.md)
- Tareas de la v1: [`specs/001-v1-catalogo/tasks.md`](specs/001-v1-catalogo/tasks.md)
