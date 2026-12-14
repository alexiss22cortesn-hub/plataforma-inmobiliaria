# Tareas 001 · v1

- Estado: **En implementación** · fases 1 a 7 hechas salvo verificaciones manuales; fase 8 sin desplegar · 2026-12-13
- Fuente: `spec.md` (qué), `plan.md` (cómo), `data-model.md` (datos).
- Regla: una tarea a la vez, en orden. Una tarea se cierra solo cuando su **Verificación** pasa.
  `[P]` = puede hacerse en paralelo con la anterior.

Leyenda de estado: `[ ]` pendiente · `[~]` en curso · `[x]` hecha

---

## Fase 1 · Cimientos

| | ID | Tarea | Requisitos | Verificación |
|---|----|-------|-----------|--------------|
| [x] | T-001 | Inicializar git, Next.js (App Router, TS estricto), Tailwind, ESLint, Prettier, estructura de carpetas del plan §3 | — | `npm run build` y `npm run lint` sin errores |
| [x] | T-002 | Instalar Supabase CLI y levantar entorno local (o proyecto de desarrollo en la nube si Docker no está disponible) | ADR-001 | `supabase status` responde; la app se conecta |
| [x] | T-003 | Migración 1: tipos, `inmobiliarias`, `miembros`, `comunas`, `sectores`, `valores_uf` | RF-001 | `supabase db reset` aplica sin errores |
| [x] | T-004 | Migración 2: `propiedades`, `propiedades_privado`, `ambientes`, `medios`, `eventos_estado`, `consultas`, `eventos_contacto`, `limites_frecuencia` con índices y CHECK | RF-001, RF-002, RF-032 | `db reset` sin errores |
| [x] | T-005 | Migración 3: funciones `es_miembro`, `es_visible`, `uf_vigente`, triggers (estado→evento, actualizado_en, inmobiliaria coherente) | RF-030, RF-032 | Pruebas pgTAP 3, 4, 5, 7 |
| [x] | T-006 | Migración 4: políticas RLS de todas las tablas y del bucket `medios` | RF-001, RNF-03 | Pruebas pgTAP 1 y 2 |
| [x] | T-007 | Migración 5: vista `v_catalogo`, funciones `guardar_propiedad`, `puede_publicarse`, `registrar_consulta`, `registrar_contacto` | RF-012, RF-021, RF-041 | Pruebas pgTAP 6 y 8 |
| [x] | T-008 | `seed.sql` de desarrollo: 6 comunas (A-07), 2 inmobiliarias de prueba, 2 admins, propiedades y valores UF | — | `db reset` deja datos navegables |
| [x] | T-009 | Suite pgTAP completa (pruebas 1 a 8 de `data-model.md`) | Constitución IV, IX | `supabase test db` en verde |
| [x] | T-010 | Clientes Supabase (`lib/supabase`: server, browser, middleware) y tipos generados de la base | — | `supabase gen types` sin diferencias |
| [x] | T-011 | Proxy (`src/proxy.ts`, antes "middleware" en Next < 16) de resolución de inmobiliaria por dominio con respaldo `INMOBILIARIA_POR_DEFECTO` | ADR-002 | Vitest: host conocido, desconocido y local |
| [x] | T-012 | CI (GitHub Actions): lint, typecheck, Vitest, pgTAP | Constitución IX | Pipeline en verde en un PR |

## Fase 2 · Lógica de dominio (pura y probada)

| | ID | Tarea | Requisitos | Verificación |
|---|----|-------|-----------|--------------|
| [x] | T-020 | `dominio/precio.ts`: formato CLP y UF, conversión y texto "oficial · ≈ referencia" según spec 6.1 | RF-012, RNF-06 | Vitest con los ejemplos de la tabla 6.1 y redondeos |
| [x] | T-021 [P] | `dominio/estados.ts`: estados válidos por operación, etiquetas, orden del catálogo | RF-030, CA-13.2, CA-01.3 | Vitest |
| [x] | T-022 [P] | `dominio/ambientes.ts`: ambientes estándar según dormitorios/baños y orden estándar | CA-12.3, CA-04.2 | Vitest: 3D2B produce la lista de CA-12.3 |
| [x] | T-023 [P] | `dominio/slug.ts`. El desplazamiento ≤ 300 m se calcula solo en la base (`guardar_propiedad`, ver data-model) | CA-03.3, RF-021 | Vitest de slug; pgTAP: distancia 100–300 m y estable al reeditar |
| [x] | T-024 [P] | Esquemas Zod de propiedad, consulta e inmobiliaria (incluye mínimos para publicar) | CA-11.3, CA-06.1 | Vitest |

## Fase 3 · Panel mínimo

| | ID | Tarea | Requisitos | Verificación |
|---|----|-------|-----------|--------------|
| [x] | T-030 | Login, recuperar contraseña, layout protegido con `getUser()` y membresía | RF-050, HU-10 | E2E: sin sesión redirige; admin de A no abre propiedad de B |
| [x] | T-031 | Lista de propiedades: portada, código, estado, publicada, consultas sin atender; búsqueda y filtro por estado | HU-15 | E2E |
| [x] | T-032 | Formulario crear/editar propiedad (grupos de CA-11.1, mapa para fijar punto exacto, usable en móvil) | HU-11, RF-021 | E2E: crear queda borrador con código |
| [x] | T-033 | Publicar / despublicar con validación de mínimos | CA-11.2–11.4 | E2E: no publica con < 3 fotos |
| [x] | T-034 | Selector de estado en la lista (≤ 2 toques) e historial en la propiedad | HU-13, RF-032 | E2E + evento registrado |
| [x] | T-035 | Revalidación por etiquetas tras cada acción | RF-031 | E2E: cambio visible en público < 1 min |
| [x] | T-036 | Impedir que una publicada quede con menos de 3 fotos (trigger en `medios` + aviso en el editor) | CA-11.7 | pgTAP + E2E |

## Fase 4 · Fotos y recorrido

| | ID | Tarea | Requisitos | Verificación |
|---|----|-------|-----------|--------------|
| [x] | T-040 | SubidorFotos: compresión WebP 2000 px + miniatura 600 px, 3 en paralelo, avance y reintento | CA-12.1, CA-12.8 | E2E con foto de 8 MB; peso final < 400 KB |
| [x] | T-041 | Ambientes: crear estándar, renombrar, ordenar, asignar y ordenar fotos, elegir portada | CA-12.2, CA-12.3 | E2E |
| [x] | T-042 | Plano: subir imagen y ubicar ambientes con un toque | CA-12.4 | E2E: posiciones guardadas en % |
| [x] | T-043 [P] | Video: campo de link de YouTube con validación | CA-12.5, A-05 | Vitest de validación de URL |
| [~] | T-044 | Vista previa del recorrido desde el panel | CA-12.7 | Manual en móvil |
| [~] | T-045 | Panorámica 360 por ambiente con Pannellum (carga diferida) | CA-12.6, CA-04.6 | Manual con una panorámica de prueba |

## Fase 5 · Sitio público

| | ID | Tarea | Requisitos | Verificación |
|---|----|-------|-----------|--------------|
| [x] | T-050 | Catálogo: tarjetas, orden, paginación de 24, estado vacío | HU-01, RF-010 | E2E |
| [x] | T-051 | Filtros por URL (operación, comuna, sector, precio en CLP o UF, tipo, dorm., baños, estac., mascotas), panel móvil con conteo | HU-02, RF-011, RF-012 | E2E: link filtrado reproduce resultado; filtro en UF encuentra propiedad en pesos |
| [x] | T-052 | Ficha: datos, etiqueta de estado, precio doble con valor UF y fecha, redirección de slug | HU-03, RF-020, RF-012 | E2E |
| [x] | T-053 | Mapa aproximado (Leaflet, círculo 300 m, carga diferida) | RF-021 | E2E: la dirección exacta no aparece en HTML ni en red |
| [x] | T-054 | Recorrido público: plano con puntos o lista, visor a pantalla completa, anterior/siguiente, video diferido | HU-04, RF-022 | E2E móvil |
| [x] | T-055 | Ficha no visible → mensaje y sugerencias | CA-03.5 | E2E |
| [~] | T-056 | Metadatos para compartir, JSON-LD, sitemap y robots | RF-061, CA-03.3 | Validador de datos estructurados de Google · Falta: validador de Google con la URL pública (tras T-084) |

## Fase 6 · Contacto y consultas

| | ID | Tarea | Requisitos | Verificación |
|---|----|-------|-----------|--------------|
| [x] | T-060 | Botón WhatsApp fijo en móvil con mensaje prellenado y conteo anónimo | HU-05, RF-040, RF-042 | E2E: URL correcta; evento registrado sin datos personales |
| [x] | T-061 | Formulario de consulta con consentimiento, campo trampa, tiempo mínimo y límite por IP | HU-06, RF-041 | E2E + pgTAP 6 |
| [~] | T-062 | Correo al administrador por consulta nueva (no bloqueante) | CA-06.4, A-09 | Prueba con correo de desarrollo · Vitest con la API simulada; falta un envío real con la clave de Resend |
| [x] | T-063 | Panel de consultas: lista, abrir WhatsApp/copiar correo, atender/deshacer, eliminar, contador | HU-14, RF-051 | E2E |
| [x] | T-064 | Página de política de privacidad (texto provisional marcado como borrador legal) | RNF-04, A-12 | Revisión manual · Texto marcado como borrador legal; revisión de abogado antes del piloto (A-12) |
| [x] | T-065 | Retención: `purgar_consultas_vencidas()` diaria con pg_cron (atendidas hace > 12 meses) | CA-14.6, RNF-04 | pgTAP |

## Fase 7 · Valor UF, PWA y calidad

| | ID | Tarea | Requisitos | Verificación |
|---|----|-------|-----------|--------------|
| [x] | T-070 | Cron diario `/api/cron/uf` (mindicador.cl, protegido con `CRON_SECRET`) + regla de lint para service_role | RF-012 | Vitest con respuesta simulada; ejecución manual guarda el valor · Ejecución manual local guardó 31 días |
| [x] | T-071 | Datos de la inmobiliaria en el panel | HU-16 | E2E |
| [~] | T-072 | PWA: manifest por inmobiliaria, service worker, página sin conexión | RF-060, HU-07 | Instalar en Android y iPhone reales · Manifest, íconos, service worker y página sin conexión hechos; falta instalar en Android y iPhone reales |
| [x] | T-073 | Accesibilidad y headers de seguridad (CSP) | RNF-02, plan §6 | axe sin errores graves; CSP sin bloqueos |
| [x] | T-074 | Lighthouse CI con presupuestos | RNF-01 | Catálogo y ficha cumplen umbrales en CI · LCP del catálogo queda como aviso (operacion.md §9-7) |

## Fase 8 · Demo (M0)

| | ID | Tarea | Requisitos | Verificación |
|---|----|-------|-----------|--------------|
| [x] | T-080 | Conseguir o tomar fotos de ejemplo con licencia libre o propias para 8–10 propiedades | CA-17.3 | Registro de origen/licencia de cada foto · 24 fotos CC0 de Wikimedia Commons/Unsplash, registro en supabase/demo/fotos/LICENCIAS.md |
| [x] | T-081 | `supabase/demo/demo.sql` con propiedades ficticias (Curicó, Molina, Teno, Romeral; arriendo y venta; varios estados) | CA-17.1 | Catálogo demo completo · En supabase/demo/demo.json (no .sql): la carga necesita subir fotos |
| [x] | T-082 | Script `demo:restaurar` y usuario admin demo | CA-17.4 | Ejecutarlo dos veces deja el mismo resultado |
| [x] | T-083 | Aviso "Sitio de demostración" cuando `es_demo` | CA-17.2 | E2E |
| [ ] | T-084 | Despliegue: proyecto Supabase de producción, Vercel, subdominio demo, cron activo | ADR-001 | Demo accesible desde celular |
| [ ] | T-085 | Verificación final: recorrer todos los criterios de aceptación de `spec.md` | — | Checklist completo |

---

## Trazabilidad rápida
Todas las HU con prioridad **D** tienen al menos una tarea. HU-07 y HU-16 (**De**) están en la fase 7.
Fuera de estas tareas no se programa nada de la v1 sin modificar antes `spec.md`.
