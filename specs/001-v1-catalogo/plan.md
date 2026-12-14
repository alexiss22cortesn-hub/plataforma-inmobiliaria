# Plan técnico 001 · v1

- Estado: **Aprobado** · 2026-12-12 (aclaraciones resueltas)
- Implementa: `spec.md` · Modelo de datos: `data-model.md`
- Decisiones aplicadas: ADR-001 a ADR-005

---

## 1. Verificación contra la constitución
| Principio | Cómo lo cumple este plan |
|-----------|--------------------------|
| II Multi-inmobiliaria | `inmobiliaria_id` en todas las tablas; tenant resuelto por dominio |
| III Una fuente de verdad | El estado solo se escribe en `propiedades.estado`; eventos por trigger |
| IV Seguridad en la base | RLS en todas las tablas; escritura pública solo por funciones RPC acotadas; pruebas pgTAP |
| V Privacidad | `propiedades_privado`; coordenadas aproximadas; consentimiento; supresión de consultas |
| VII Móvil y liviano | Server Components, imágenes WebP comprimidas, JS mínimo en páginas públicas, presupuesto en CI |
| VIII Simplicidad | Una app Next.js + Supabase; dependencias listadas en §4 con motivo |
| IX Pruebas | pgTAP (RLS y estados), Vitest (lógica), Playwright (flujos) |

## 2. Arquitectura

```
Navegador (PWA)
   │
   ├── Páginas públicas  ──►  Next.js Server Components ──► Supabase (clave anon + RLS)
   │     catálogo, ficha         caché por etiquetas
   │
   ├── Panel /admin  ─────►  Server Actions (sesión del admin) ──► Supabase (RLS como el usuario)
   │                              │
   │                              └─► revalidateTag(...)  ⇒ lo público se actualiza (RF-031)
   │
   └── Subida de fotos ───►  Supabase Storage directo (compresión previa en el navegador)
```

- **Lectura pública**: Server Components consultan con la clave anon. RLS decide qué es visible (RF-030).
  Se cachea con `unstable_cache`/`fetch` etiquetado `inmobiliaria:{id}` y `propiedad:{codigo}`.
- **Escritura del admin**: Server Actions con el cliente Supabase de la sesión (cookies, `@supabase/ssr`).
  Cada acción valida con Zod, escribe y llama `revalidateTag`. Nunca se usa `service_role` para operaciones del admin.
- **Escritura pública** (consultas y conteo de WhatsApp): solo por funciones `security definer`
  (`registrar_consulta`, `registrar_contacto`) que validan, limitan frecuencia y escriben. El rol anon no tiene INSERT directo.
- **Resolución de inmobiliaria**: `middleware.ts` lee el host y busca `inmobiliarias.dominio`
  (con caché); en desarrollo usa `INMOBILIARIA_POR_DEFECTO`. El id viaja en un header interno.
- **Ocultar arrendadas**: no hay cron; la política RLS compara `estado_desde` con `now()` (ADR-004).
  Para que la caché no muestre una arrendada vencida, las páginas públicas tienen `revalidate = 3600` además de la invalidación por etiqueta.

## 3. Estructura del repositorio

```
/
├── specs/                         ← SDD (este directorio)
├── supabase/
│   ├── migrations/                ← SQL versionado (data-model.md → migraciones)
│   ├── seed.sql                   ← 2 inmobiliarias de prueba, comunas, propiedades
│   └── tests/                     ← pgTAP: RLS y transiciones de estado
├── src/
│   ├── app/
│   │   ├── (publico)/
│   │   │   ├── page.tsx                       ← catálogo + filtros
│   │   │   ├── propiedades/[slug]/page.tsx    ← ficha + recorrido   (slug = "123-casa-3d2b-sector-x")
│   │   │   ├── privacidad/page.tsx
│   │   │   └── offline/page.tsx
│   │   ├── admin/
│   │   │   ├── login/page.tsx
│   │   │   ├── (protegido)/layout.tsx         ← exige sesión y membresía
│   │   │   ├── (protegido)/page.tsx           ← resumen: consultas sin atender, propiedades por estado
│   │   │   ├── (protegido)/propiedades/page.tsx
│   │   │   ├── (protegido)/propiedades/nueva/page.tsx
│   │   │   ├── (protegido)/propiedades/[id]/page.tsx        ← pestañas: Ficha · Fotos y recorrido · Estado
│   │   │   ├── (protegido)/consultas/page.tsx
│   │   │   └── (protegido)/inmobiliaria/page.tsx
│   │   ├── sitemap.ts · robots.ts · manifest.ts
│   │   └── layout.tsx
│   ├── componentes/
│   │   ├── catalogo/   (TarjetaPropiedad, Filtros, Paginacion)
│   │   ├── ficha/      (Galeria, DatosFicha, MapaAproximado, BotonWhatsApp, FormularioConsulta)
│   │   ├── recorrido/  (Recorrido, PlanoConPuntos, VisorAmbiente, VisorPanoramica, Video)
│   │   └── admin/      (FormPropiedad, SubidorFotos, EditorRecorrido, SelectorEstado, ListaConsultas)
│   ├── dominio/        ← lógica pura y probada: estados, formato de precios, slug, visibilidad, ambientes estándar
│   ├── datos/          ← consultas a Supabase (lectura pública y del panel)
│   ├── acciones/       ← Server Actions del panel
│   └── lib/supabase/   ← clientes server/browser/middleware
├── tests/e2e/          ← Playwright
└── CLAUDE.md
```

## 4. Dependencias
| Paquete | Para qué | Por qué este |
|---------|----------|-------------|
| `next`, `react`, `typescript` | App | ADR-001 |
| `@supabase/supabase-js`, `@supabase/ssr` | Datos y sesión con cookies | Oficial |
| `zod` | Validar formularios y Server Actions | Un esquema sirve a cliente y servidor |
| `tailwindcss` | Estilos | Sin runtime JS; rápido de mantener |
| `leaflet` + `react-leaflet` | Mapa aproximado y ubicar punto en el panel | OpenStreetMap, sin clave ni costo (ADR-005) |
| `pannellum` | Panorámicas 360 (De) | Gratis, liviano; se carga solo si hay panorámica |
| `browser-image-compression` | Comprimir fotos antes de subir | Evita pagar transformaciones de imagen |
| `@serwist/next` | Service worker de la PWA | Sucesor mantenido de next-pwa |
| `vitest`, `@playwright/test`, pgTAP (vía Supabase CLI) | Pruebas | Constitución IX |
| Correo transaccional (p. ej. Resend) | Aviso de consulta nueva (si A-09 = sí) | Plan gratuito suficiente |

Sin librería de componentes pesada; el panel usa componentes propios con Tailwind.

## 5. Diseño por área

### 5.1 Catálogo (RF-010, RF-011)
- Filtros en `searchParams`: `operacion` (arriendo|venta; por defecto arriendo), `comuna`, `sector`, `tipo`, `precio_min`, `precio_max`, `dorm`, `banos`, `estac`, `mascotas`, `pagina`.
- Consulta a la vista `v_catalogo` (ver data-model) con índices por inmobiliaria + estado + precio.
- Precio (RF-012): `v_catalogo` entrega `precio_clp` y `precio_uf` calculados con el valor UF vigente.
  El filtro acepta `moneda_filtro=CLP|UF` y compara contra la columna correspondiente.
  `dominio/precio.ts` formatea "**UF 3.200** · ≈ $ 126.400.000" según la sección 6.1 de la spec.
- **Valor UF del día**: Vercel Cron diario (08:00 Chile) llama a `/api/cron/uf`, que consulta
  `mindicador.cl` (pública, sin clave) y guarda en `valores_uf` con la clave service_role (único uso
  permitido, en un route handler protegido por `CRON_SECRET`). Si falla, se reintenta en la siguiente
  ejecución y mientras tanto rige el último valor conocido. Respaldo: API de la CMF (requiere clave gratuita).
- Página renderizada en servidor; los filtros son un formulario GET que funciona sin JavaScript.

### 5.2 Ficha (RF-020, RF-021, RF-061)
- `generateMetadata`: título "Casa 3D2B en {sector}, {comuna} · {precio}", descripción, `og:image` = portada.
- JSON-LD `schema.org` tipo `RealEstateListing` con `Offer` (precio y moneda).
- Si el slug no coincide con el código, redirección 308 al slug correcto (el código es lo que identifica).
- Mapa: `MapaAproximado` carga Leaflet de forma diferida (`dynamic`, sin SSR) y dibuja un círculo de 300 m en `lat_aprox/lng_aprox`.

### 5.3 Recorrido (RF-022)
- Datos: ambientes ordenados + medios por ambiente + `plano_path` + `video_url`.
- `PlanoConPuntos`: imagen del plano con botones posicionados en `pos_x/pos_y` (porcentaje), accesibles con teclado.
- `VisorAmbiente`: galería a pantalla completa, deslizar, anterior/siguiente ambiente.
- `VisorPanoramica`: Pannellum cargado solo al abrir.
- Video: incrustación de YouTube con carga diferida (miniatura primero, iframe al tocar) para no castigar el rendimiento.

### 5.4 Contacto (RF-040, RF-041, RF-042)
- WhatsApp: `https://wa.me/{numero}?text={mensaje codificado}`. Al tocar, `registrar_contacto(propiedad_id, 'whatsapp')` vía `navigator.sendBeacon` a un route handler (no bloquea).
- Consulta: Server Action → RPC `registrar_consulta`. Antispam: campo trampa oculto, tiempo mínimo de llenado (3 s) y límite por IP con hash (5 por hora) guardado en `limites_frecuencia`. La IP no se guarda en claro.
- Si A-09 = sí: tras registrar, envío de correo al `email_contacto` de la inmobiliaria (no bloquea la respuesta al cliente).

### 5.5 Panel
- Autenticación: Supabase Auth con correo y contraseña; usuarios creados por nosotros (script o panel de Supabase) más una fila en `miembros`. Registro público deshabilitado.
- `(protegido)/layout.tsx` verifica sesión con `getUser()` (no `getSession()`) y membresía; si no, redirige a login.
- **FormPropiedad**: un esquema Zod compartido; guarda `propiedades` + `propiedades_privado` con la función `guardar_propiedad` (una transacción), que además calcula `lat_aprox/lng_aprox`.
- **Publicar**: acción que valida mínimos (CA-11.3) en servidor y en la base (función `puede_publicarse`).
- **SubidorFotos**: comprime en el navegador a WebP máx. 2000 px y ~80% calidad, genera además una miniatura de 600 px, sube en paralelo (3 a la vez) a `medios/{inmobiliaria_id}/{propiedad_id}/{uuid}.webp`, y registra en `medios`. Muestra avance por foto y permite reintentar.
- **EditorRecorrido**: crea ambientes estándar según dormitorios/baños (`dominio/ambientes.ts`), ordenar arrastrando, asignar fotos a ambientes, subir plano y tocar para ubicar cada ambiente.
- **SelectorEstado**: menú en la fila de la lista (CA-13.1); solo muestra estados válidos para la operación.
- Toda acción termina con `revalidateTag('inmobiliaria:{id}')` y `revalidateTag('propiedad:{codigo}')`.

### 5.6 Demostración (RF-070, HU-17)
- `supabase/demo/` contiene `demo.sql` (inmobiliaria `es_demo = true`, subdominio `demo.`, 8–10
  propiedades ficticias en Curicó, Molina, Teno y Romeral, arriendo y venta, distintos estados) y las
  fotos de ejemplo (propias o con licencia libre, ver CA-17.3).
- Script `npm run demo:restaurar`: borra los datos de la inmobiliaria demo, los vuelve a cargar y
  sube las fotos al storage. Usa service_role; se ejecuta solo desde la terminal, nunca desde la app.
- Si `es_demo`, el layout público muestra el aviso de CA-17.2 y el WhatsApp apunta a nuestro número.

### 5.7 PWA (RF-060)
- `manifest.ts` dinámico por inmobiliaria (nombre, colores, íconos desde su logo).
- Service worker: caché de recursos estáticos y página `offline`; **no** cachea datos de propiedades (el estado debe ser real).

## 6. Seguridad
- RLS en todas las tablas (detalle en `data-model.md`).
- Storage: bucket `medios` de lectura pública (las rutas llevan UUID); escritura solo para miembros de la inmobiliaria de la carpeta.
- Headers: CSP restrictiva (permitir OSM tiles, YouTube), `X-Frame-Options`, `Referrer-Policy`.
- Variables: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` públicas; `SUPABASE_SERVICE_ROLE_KEY` solo en scripts de terminal y en `src/app/api/cron/` (protegido por `CRON_SECRET`); una regla de lint prohíbe importarla en cualquier otro lugar.

## 7. Estrategia de pruebas
| Nivel | Herramienta | Qué cubre |
|-------|-------------|-----------|
| Base de datos | pgTAP | Aislamiento entre 2 inmobiliarias en cada tabla; anon no ve borradores ni privado; visibilidad de arrendadas vencidas; CHECK de estados; trigger de eventos; RPC de consulta y límite de frecuencia |
| Unidad | Vitest | `dominio/`: formato de precios, slug, ambientes estándar, transiciones válidas, cálculo de coordenada aproximada |
| Punta a punta | Playwright (móvil y escritorio) | Cliente: filtrar → ficha → recorrido → consulta. Admin: login → crear → fotos → publicar → cambiar a Arrendada → desaparece tras N días (con reloj simulado) |
| Rendimiento | Lighthouse CI | Presupuestos de RNF-01 en catálogo y ficha |

## 8. Entornos
- **Local**: Supabase CLI con Docker (`supabase start`). Si Docker no está disponible en Windows, un proyecto Supabase de desarrollo en la nube.
- **Preview**: cada rama en Vercel apunta al proyecto de desarrollo.
- **Producción**: proyecto Supabase aparte; migraciones aplicadas con `supabase db push` desde CI.

## 9. Fases de implementación (base para `tasks.md`)
1. **Cimientos**: repo, Next.js, Tailwind, Supabase local, migraciones, seed, pruebas pgTAP de RLS.
2. **Panel mínimo**: login, lista y formulario de propiedades, estado con historial.
3. **Fotos y recorrido**: subida, ambientes, plano, video.
4. **Público**: catálogo con filtros, ficha, recorrido, mapa.
5. **Contacto**: WhatsApp, formulario, consultas en el panel, correo.
6. **Pulido**: PWA, SEO (sitemap, JSON-LD), accesibilidad, presupuestos de rendimiento.
7. **Demo**: datos de ejemplo, fotos, script de restauración, despliegue en subdominio (M0).
8. **Piloto** (cuando exista la inmobiliaria): alta, carga de propiedades reales y medición de M1–M4.

## 10. Ajustes por Next.js 16 (2026-12-12)
- `middleware.ts` se llama ahora `src/proxy.ts` (misma función). Corre en Node.js.
- Con `cacheComponents` activado, la caché etiquetada se hace con `"use cache"` + `cacheTag()` en vez de `unstable_cache`;
  la invalidación sigue siendo `revalidateTag`/`updateTag` (RF-031).
- Con `cacheComponents`, el panel lee la sesión detrás de `<Suspense>` y el cliente Supabase del servidor llama `await io()`.
  Por el streaming, `notFound()` del panel responde 200 con la página 404 (sin datos); en las páginas públicas (fase 5) el 404 debe resolverse antes de transmitir.
- Next 16 mantiene montadas (ocultas) las páginas visitadas (Activity): las pruebas E2E usan selectores exactos.
- El mapa del panel usa `leaflet` directo, sin `react-leaflet` (una dependencia menos).
- Las pruebas E2E corren con un solo worker porque comparten la base local.
- Fotos (fase 4): WebP con respaldo JPEG (Safari no codifica WebP en canvas); compresión sin Web Worker, porque la librería
  lo descargaría de un CDN. Panorámicas a 4096 px (límite de textura WebGL), sin miniatura; una por ambiente.
- El plano se guarda solo en `propiedades.plano_path` (el tipo de medio `plano` queda sin uso).
- Ordenar ambientes y fotos es con botones ↑ ↓ (accesibles con teclado y fáciles en el celular) en vez de arrastrar.
- La primera foto subida queda de portada si no hay otra.
- El visor del recorrido usa `<dialog>` y desplazamiento con `scroll-snap` (deslizar nativo, sin librería).
- Supabase local usa los puertos 56320–56329 para no chocar con otros proyectos en el mismo equipo.
- Fases 5 a 8 (2026-12-13):
  - Lecturas públicas con `"use cache"` + `cacheTag` y `cacheLife("hours")` (revalidación horaria de ADR-004). La inmobiliaria
    sale del header del proxy, que es dato de la petición: cada página pública lo lee detrás de `<Suspense>`.
  - Con ese streaming, una ficha inexistente responde 200 con `noindex` y el mensaje de CA-03.5, y el slug viejo redirige con
    meta refresh 0 (Next agrega el 308 en los datos de la página). Los bots de vista previa (WhatsApp, Facebook) reciben los
    metadatos en el `<head>` (lista `htmlLimitedBots` de Next).
  - El conteo de resultados antes de aplicar filtros (CA-02.4) es un route handler `/api/catalogo/conteo`; el toque a WhatsApp
    se cuenta en `/api/contacto` con `sendBeacon`.
  - Antispam: el tiempo mínimo se mide desde que el formulario se monta en el navegador; sin JavaScript la consulta no se envía
    (se ofrece WhatsApp).
  - Aviso por correo sin `service_role`: la función `aviso_consulta(id)` entrega el correo de la inmobiliaria solo para una consulta
    recién creada (10 min), y solo quien la creó conoce su id. Se envía con `after()` por la API HTTP de Resend.
  - Fotos sin ambiente asignado aparecen al final del recorrido como "Otras fotos".
  - Para CA-03.5 la función `perfil_propiedad(codigo, inmobiliaria)` entrega solo comuna, tipo y operación de una propiedad oculta.
  - PWA sin `@serwist/next` (no es compatible con Turbopack): `public/sw.js` escrito a mano, solo cachea `/offline` y
    `/_next/static`. Íconos generados por inmobiliaria en `/icono/[tam]` (logo o iniciales).
  - El valor UF "del día" es el de la fecha de Chile, no la de UTC de la base (migración 10).
  - Demo: `supabase/demo/demo.json` + `scripts/demo-restaurar.mts` (Node 24 ejecuta TypeScript). Si no hay fotos en
    `supabase/demo/fotos/{n}/{ambiente}-*.jpg`, genera imágenes de relleno con `sharp`.
  - Lighthouse CI se identifica como rastreador (`Chrome-Lighthouse`), como los bots que leen metadatos; el LCP queda como aviso.

## 11. Riesgos técnicos
| Riesgo | Mitigación |
|--------|-----------|
| Fotos pesadas desde celular agotan storage | Compresión obligatoria en el navegador; ~250 KB por foto ⇒ 200 casas × 30 fotos ≈ 1,5 GB |
| Caché pública muestra estado viejo | Invalidación por etiqueta en cada acción + `revalidate` de 1 h |
| Errores de RLS exponen datos | Pruebas pgTAP obligatorias en CI antes de cualquier deploy |
| Safari iOS y PWA | Probar instalación y gestos en iPhone real en la fase 6 |
