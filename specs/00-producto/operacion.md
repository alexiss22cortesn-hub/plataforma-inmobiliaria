# Operación, secretos y privacidad

Cómo se configura y opera la plataforma sin exponer datos. Complementa la constitución (IV y V) y el plan
de cada funcionalidad. **Este archivo nunca contiene valores secretos**: solo dice qué existe, para qué sirve
y dónde se guarda.

Última revisión: 2026-12-13

---

## 1. Entornos

| Entorno | Base de datos | App | Quién lo usa |
|---------|---------------|-----|--------------|
| Local | Supabase CLI en Docker (puertos 56320–56329) | `npm run dev` en `localhost:3000` | Equipo |
| CI | Supabase CLI en GitHub Actions (se crea y se borra en cada ejecución) | build de prueba | GitHub |
| Preview | Proyecto Supabase de desarrollo en la nube (por crear) | Vercel, una URL por rama | Equipo |
| Producción | Proyecto Supabase de producción (por crear, plan Pro) | Vercel + dominio de cada inmobiliaria | Clientes |

La demo (HU-17) vive en producción como una inmobiliaria más con `es_demo = true`.

## 2. Variables de entorno

Regla: lo que empieza con `NEXT_PUBLIC_` **llega al navegador** y lo puede ver cualquiera. Nunca va ahí un secreto.

| Variable | ¿Pública? | Dónde se define | Para qué | Estado |
|----------|:---------:|-----------------|----------|--------|
| `NEXT_PUBLIC_SUPABASE_URL` | Sí | `.env.local`, Vercel | Dirección del proyecto Supabase | En uso |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Sí | `.env.local`, Vercel | Clave anónima; su poder lo limita RLS | En uso |
| `INMOBILIARIA_POR_DEFECTO` | No | `.env.local`, Vercel **solo Preview** | Slug usado si el dominio no es de ninguna inmobiliaria. **No definir en Producción** (un dominio desconocido debe dar 404) | En uso |
| `NEXT_PUBLIC_NOMBRE_PLATAFORMA` | Sí | `.env.local`, Vercel | Nombre provisional (A-11) | En uso |
| `SUPABASE_SERVICE_ROLE_KEY` | **Secreta** | Vercel (solo para el cron), terminal del equipo | Salta RLS. Solo en `src/app/api/cron/` y scripts de terminal (plan §6); una regla de ESLint lo impide en otro lugar. En local, `demo:restaurar` la toma de `supabase status` | En uso (T-070, T-082) |
| `CRON_SECRET` | **Secreta** | Vercel | Protege `/api/cron/uf` (Vercel Cron la envía como `Authorization: Bearer`) | En uso (T-070) |
| `SAL_IP` | **Secreta** | Vercel | Sal del hash de IP para el límite de consultas y de toques a WhatsApp (RF-041, RF-042). Si cambia, se reinician los contadores; no se pierde nada más. Sin ella se usa una sal de desarrollo: **obligatoria en producción** | En uso (T-061) |
| `RESEND_API_KEY` | **Secreta** | Vercel | Aviso por correo de consulta nueva (A-09). Sin ella no se envía nada (solo se anota en el registro) | En uso (T-062) |
| `CORREO_REMITENTE` | No | Vercel | Remitente de los avisos, p. ej. `Avisos <avisos@dominio.cl>` (dominio verificado en Resend) | En uso (T-062) |
| `DEMO_CLAVE` | **Secreta** | Terminal del equipo | Clave del administrador demo al restaurar la demo fuera de local (en local: `clave-demo-123`) | En uso (T-082) |
| `DEMO_DOMINIO`, `DEMO_WHATSAPP` | No | Terminal del equipo | Subdominio de la demo (local: `demo.localhost`) y nuestro número de WhatsApp para la demo | En uso (T-082) |

- `.env.example` (en el repo) lista las variables **sin valores**. `.env.local` (fuera del repo, en `.gitignore`) tiene los valores locales.
- Valores locales: `npx supabase status`. Son claves de desarrollo conocidas; igual no se suben.

## 3. Secretos: dónde se guardan y qué hacer si se filtran

| Secreto | Dónde vive | Quién tiene acceso |
|---------|------------|--------------------|
| Claves de Supabase de producción (service_role, contraseña de la base) | Panel de Supabase y variables de Vercel | Equipo (2 personas) |
| Variables de Vercel | Panel de Vercel | Equipo |
| Cuentas (GitHub, Supabase, Vercel, dominio, correo) | Gestor de contraseñas del equipo, con 2FA activado | Equipo |
| Secretos de CI (si se agregan, p. ej. para `supabase db push`) | GitHub → Settings → Secrets | Equipo |

- Nunca en el repo, en un issue, en un chat ni en capturas de pantalla.
- **Si se filtra** la `service_role` o la contraseña de la base: rotarla en Supabase de inmediato, actualizar Vercel y redesplegar.
  Si se filtra la anon key no es grave (es pública por diseño), pero se rota igual si hubo un cambio de proyecto.
- Revisión antes de cada commit: `git status` no debe mostrar `.env.local`; nunca usar `git add -f` con archivos de entorno.

## 4. Credenciales de usuarios

| Entorno | Usuarios | Cómo se crean |
|---------|----------|---------------|
| Local | `admin-a@ejemplo.cl` y `admin-b@ejemplo.cl`, clave `clave-dev-123` | `supabase/seed.sql`. **Solo locales**: el seed no se ejecuta en la nube (`supabase db push` no lo aplica) |
| Demo | `admin@demo.cl`. Local: clave `clave-demo-123`; en la nube, la de `DEMO_CLAVE` (propia y distinta) | Script `npm run demo:restaurar` (idempotente: borra y recarga la demo) |
| Producción | Un usuario por administrador de cada inmobiliaria | Nosotros: panel de Supabase (Authentication → Add user) + fila en `miembros`. No hay registro público (CA-10.2) |

- Una clave de producción nunca se reutiliza en desarrollo ni se comparte por WhatsApp en claro: se envía la invitación de Supabase o
  el enlace de "recuperar contraseña" para que la persona la cree.
- Dar de baja a un administrador: borrar su fila de `miembros` (pierde acceso de inmediato) y, si deja la empresa, el usuario.

## 5. Privacidad (Ley 19.628 y Ley 21.719)

**Datos personales que guarda la plataforma**

| Dato | Tabla | Para qué | Quién lo ve |
|------|-------|----------|-------------|
| Nombre, teléfono, correo y mensaje del cliente | `consultas` | Responder su consulta (HU-06) | Solo administradores de esa inmobiliaria |
| Correo del administrador | `auth.users` | Entrar al panel; autor en el historial de estados | Administradores de la misma inmobiliaria |
| Hash de la IP (con sal) | `limites_frecuencia` | Antispam; los registros de más de 24 h se borran en cada uso | Nadie (solo funciones de la base) |
| Dirección y coordenadas exactas de la propiedad | `propiedades_privado` | Coordinar visitas | Solo administradores (nunca público, ADR-005) |

**No se guarda**: la IP en claro, datos de quien toca WhatsApp (`eventos_contacto` es anónimo), cookies de seguimiento ni analítica de terceros.

**Reglas**
- Supresión: una consulta se elimina desde el panel (CA-14.5). No hay copias en otras tablas.
- No escribir datos personales en logs (`console.log`), en mensajes de error ni en issues.
- Las pruebas y la demo usan solo datos inventados (CA-17.3).
- Supabase Studio y la base de producción solo los abre el equipo, para soporte o incidentes.
- Responsable del tratamiento: la inmobiliaria; nosotros somos encargados (A-12). El texto legal final requiere asesoría antes del piloto.

**Plazo de conservación** (decidido el 2026-12-13, CA-14.6): las consultas atendidas se borran solas 12 meses después
de atendidas (pg_cron diario, 07:15 UTC). Las no atendidas se conservan hasta que se atiendan o se eliminen a mano.

## 6. Repositorio y código

- El repositorio de GitHub es **público**. Hoy se ve todo: código, specs y el documento de producto (PDF). La constitución XI
  dice que licenciamos el software: **hay que hacerlo privado**. Solo puede hacerlo la cuenta dueña (`alexiss22cortesn-hub`):
  Settings → General → Change visibility. La cuenta `Vejat` tiene permiso de escritura, no de administración.
- Los commits muestran el nombre y el correo del autor. Desde el 2026-12-13 este repo usa el correo `noreply` de GitHub
  (`git config user.email`); 7 commits anteriores muestran un correo personal mientras el repo sea público.
- Nada de lo que hay en el repo debe ser secreto, aunque el repo sea privado.

## 7. Enlaces

| Qué | Dirección |
|-----|-----------|
| Repositorio | https://github.com/alexiss22cortesn-hub/plataforma-inmobiliaria |
| CI | Pestaña *Actions* del repositorio |
| App local | http://localhost:3000 (panel: `/admin/login`) |
| Supabase Studio local | http://127.0.0.1:56323 |
| Correos de prueba locales (Mailpit) | http://127.0.0.1:56324 |
| API Supabase local | http://127.0.0.1:56321 |
| Supabase de producción | Por crear (T-084) |
| Vercel | Por crear (T-084) |
| Demo local | http://demo.localhost:3000 (tras `npm run demo:restaurar`) |
| Demo | Subdominio por definir (A-08, T-084) |

## 8. Antes del primer despliegue a producción (T-084)

- [ ] Repositorio privado.
- [ ] Proyecto Supabase de producción en plan Pro, región más cercana (São Paulo), 2FA en la cuenta.
- [ ] En el panel de Supabase (no se toma de `config.jsonc`, que es solo local):
  - [ ] Authentication → registro público **deshabilitado**.
  - [ ] *Site URL* y *Redirect URLs* con los dominios reales (incluye `/admin/auth/confirmar`).
  - [ ] SMTP propio para los correos de autenticación (el de Supabase tiene un límite muy bajo).
  - [ ] Respaldos diarios activos (RNF-07).
- [ ] Migraciones aplicadas con `supabase db push`; **el seed no se aplica**.
- [ ] Desde el primer despliegue, las migraciones existentes no se editan: todo cambio va en una migración nueva.
- [ ] Variables de Vercel según la sección 2; `INMOBILIARIA_POR_DEFECTO` solo en Preview.
- [x] Headers de seguridad y CSP (T-073): se definen en `next.config.ts` a partir de `NEXT_PUBLIC_SUPABASE_URL`.
- [ ] Política de privacidad revisada por un abogado (T-064 dejó un borrador marcado como tal).
- [ ] Extensión `pg_cron` disponible (la activa la migración 7) y la purga de consultas programada (`select * from cron.job`).
- [ ] Vercel Cron activo para `/api/cron/uf` (`vercel.json`) y primera ejecución manual con `CRON_SECRET`.
- [ ] Dominio de Resend verificado y `CORREO_REMITENTE` con ese dominio.
- [ ] Demo: `DEMO_DOMINIO`, `DEMO_CLAVE` y `DEMO_WHATSAPP`; ejecutar `npm run demo:restaurar` apuntando a producción.

## 9. Puntos abiertos de consistencia

| # | Tema | Riesgo | Propuesta |
|---|------|--------|-----------|
| 1 | Una propiedad publicada podía quedar con menos de 3 fotos | Ficha pobre en el sitio | **Resuelto** (CA-11.7): se impide el borrado |
| 2 | Archivo subido pero no registrado (se cerró la página en medio) | Espacio ocupado sin uso | Limpieza periódica de archivos sin fila en `medios` |
| 3 | Plazo de conservación de consultas | Cumplimiento Ley 21.719 | **Resuelto** (CA-14.6): 12 meses tras atender |
| 4 | Fotos en Safari/iPhone y celulares lentos | Sin probar en equipos reales | Probar durante la revisión de T-044 |
| 5 | Mapas de OpenStreetMap | Su política no permite tráfico alto | Cambiar de proveedor si el portal (v2) crece |
| 6 | Versiones muy nuevas (Next 16, ESLint 10, Vitest 5) | Cambios que rompen | Actualizar solo con el CI en verde |
| 7 | LCP del catálogo 3,0–3,1 s en Lighthouse (4G lento simulado); rendimiento 0,93 | RNF-01 pide LCP < 2,5 s en 4G | Medir en un celular real con 4G tras el despliegue; si no cumple, precargar la primera portada |
| 8 | Con el streaming de Next, una ficha inexistente responde 200 (con `noindex`) y un slug viejo redirige con meta refresh 0 (308 en los datos de la página) | Menor para SEO | Aceptado; Google trata el meta refresh 0 como redirección permanente |
| 9 | Fotos de la demo: 24 fotos CC0 genéricas (no son de Curicó) que se repiten entre propiedades | La demo puede verse genérica | Reemplazar por fotos propias de casas de la zona en `supabase/demo/fotos/{n}/` cuando se tengan |
| 10 | Consultas no atendidas no tienen plazo de borrado | Datos guardados sin límite si nadie las atiende | Decidir si también se borran (p. ej. a los 24 meses) |
