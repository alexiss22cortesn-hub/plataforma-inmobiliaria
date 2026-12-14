# Modelo de datos 001 · v1

- Estado: **Implementado** en `supabase/migrations` (T-003 a T-007). Ante diferencias manda la migración; los cambios se anotan en *Cambios al implementar*.
- Reglas: constitución II, IV, V · ADR-002, ADR-004, ADR-005.

## Diagrama

```
inmobiliarias 1──* miembros *──1 auth.users
      │
      ├──* propiedades 1──1 propiedades_privado
      │        ├──* ambientes 1──* medios
      │        ├──* medios (sin ambiente: plano, portada suelta)
      │        ├──* eventos_estado
      │        ├──* consultas
      │        └──* eventos_contacto
      │
comunas 1──* sectores        valores_uf (fecha, valor)
```

## Tipos

```sql
create type operacion_t      as enum ('arriendo', 'venta');
create type tipo_propiedad_t as enum ('casa', 'departamento');
create type estado_t         as enum ('proximamente', 'disponible', 'reservada', 'arrendada', 'vendida');
create type moneda_t         as enum ('CLP', 'UF');
create type tri_t            as enum ('si', 'no', 'consultar');          -- acepta mascotas
create type rol_t            as enum ('admin');                          -- v2: 'operador', 'superadmin'
create type tipo_medio_t     as enum ('foto', 'panoramica', 'plano');
create type tipo_ambiente_t  as enum ('acceso','living','comedor','cocina','dormitorio','bano','patio','terraza','logia','estacionamiento','otro');
```

## Tablas

```sql
create table inmobiliarias (
  id                    uuid primary key default gen_random_uuid(),
  nombre                text not null,
  slug                  text not null unique,
  dominio               text unique,                         -- host público, ej. casas.mi-inmobiliaria.cl
  whatsapp              text not null,                       -- formato E.164 sin '+', ej. 56912345678
  email_contacto        text,
  logo_path             text,
  color_primario        text default '#1f4e79',
  dias_visible_cerrada  int  not null default 7 check (dias_visible_cerrada between 0 and 60),
  permite_venta         boolean not null default true,     -- A-02: arriendo y venta
  es_demo               boolean not null default false,    -- HU-17: muestra aviso de demostración
  creado_en             timestamptz not null default now()
);

create table miembros (
  user_id         uuid not null references auth.users on delete cascade,
  inmobiliaria_id uuid not null references inmobiliarias on delete cascade,
  rol             rol_t not null default 'admin',
  creado_en       timestamptz not null default now(),
  primary key (user_id, inmobiliaria_id)
);

create table comunas  (id smallint primary key, nombre text not null unique, region text not null);
create table sectores (id int generated always as identity primary key,
                       comuna_id smallint not null references comunas,
                       nombre text not null, unique (comuna_id, nombre));

create table propiedades (
  id                uuid primary key default gen_random_uuid(),
  inmobiliaria_id   uuid not null references inmobiliarias,
  codigo            int  generated always as identity unique,    -- ADR-002: único en toda la plataforma
  slug              text not null,                               -- "casa-3d2b-centro", sin el código
  operacion         operacion_t not null default 'arriendo',
  tipo              tipo_propiedad_t not null,
  titulo            text not null check (char_length(titulo) <= 80),
  descripcion       text,
  -- precio
  precio            numeric(14,2) not null check (precio > 0),
  moneda            moneda_t not null default 'CLP',
  gastos_comunes    int check (gastos_comunes >= 0),
  -- características
  m2_construidos    numeric(8,2),
  m2_terreno        numeric(10,2),
  dormitorios       smallint not null check (dormitorios >= 0),
  banos             smallint not null check (banos >= 0),
  estacionamientos  smallint not null default 0,
  bodega            boolean not null default false,
  patio             boolean not null default false,
  amoblado          boolean not null default false,
  acepta_mascotas   tri_t not null default 'consultar',
  disponible_desde  date,
  -- requisitos
  renta_minima      int,
  requiere_aval     boolean,
  meses_garantia    smallint,
  -- ubicación pública
  comuna_id         smallint not null references comunas,
  sector_id         int references sectores,
  lat_aprox         double precision not null,
  lng_aprox         double precision not null,
  -- recorrido
  plano_path        text,
  video_url         text,
  portada_medio_id  uuid,                                        -- FK diferida a medios
  -- estado
  estado            estado_t not null default 'proximamente',
  estado_desde      timestamptz not null default now(),
  publicada         boolean not null default false,
  publicada_en      timestamptz,
  creado_en         timestamptz not null default now(),
  actualizado_en    timestamptz not null default now(),
  constraint estado_segun_operacion check (
    (operacion = 'arriendo' and estado <> 'vendida') or
    (operacion = 'venta'    and estado <> 'arrendada'))
);
create index on propiedades (inmobiliaria_id, publicada, estado);
create index on propiedades (inmobiliaria_id, operacion, comuna_id);

create table propiedades_privado (                 -- ADR-005: nunca legible por anon
  propiedad_id     uuid primary key references propiedades on delete cascade,
  inmobiliaria_id  uuid not null references inmobiliarias,
  direccion_exacta text not null,
  lat              double precision not null,
  lng              double precision not null,
  notas_internas   text
);

create table ambientes (
  id               uuid primary key default gen_random_uuid(),
  inmobiliaria_id  uuid not null references inmobiliarias,
  propiedad_id     uuid not null references propiedades on delete cascade,
  tipo             tipo_ambiente_t not null,
  nombre           text not null,                 -- "Dormitorio 2"
  orden            smallint not null,
  pos_x            numeric(5,2) check (pos_x between 0 and 100),   -- % sobre el plano
  pos_y            numeric(5,2) check (pos_y between 0 and 100)
);
create index on ambientes (propiedad_id, orden);

create table medios (
  id               uuid primary key default gen_random_uuid(),
  inmobiliaria_id  uuid not null references inmobiliarias,
  propiedad_id     uuid not null references propiedades on delete cascade,
  ambiente_id      uuid references ambientes on delete set null,
  tipo             tipo_medio_t not null default 'foto',
  path             text not null,                 -- {inmobiliaria_id}/{propiedad_id}/{uuid}.webp
  path_miniatura   text,
  ancho            int, alto int,
  orden            smallint not null default 0,
  creado_en        timestamptz not null default now()
);
create index on medios (propiedad_id, ambiente_id, orden);
alter table propiedades add constraint portada_fk
  foreign key (portada_medio_id) references medios on delete set null deferrable initially deferred;

create table eventos_estado (                     -- ADR-004: historial y outbox de v1.5
  id               bigint generated always as identity primary key,
  inmobiliaria_id  uuid not null references inmobiliarias,
  propiedad_id     uuid not null references propiedades on delete cascade,
  estado_anterior  estado_t,
  estado_nuevo     estado_t not null,
  usuario_id       uuid references auth.users,
  creado_en        timestamptz not null default now()
);

create table consultas (
  id               uuid primary key default gen_random_uuid(),
  inmobiliaria_id  uuid not null references inmobiliarias,
  propiedad_id     uuid references propiedades on delete set null,
  nombre           text not null check (char_length(nombre) between 2 and 100),
  telefono         text,
  email            text,
  mensaje          text check (char_length(mensaje) <= 1000),
  consentimiento   boolean not null check (consentimiento),
  atendida         boolean not null default false,
  atendida_por     uuid references auth.users,
  atendida_en      timestamptz,
  creado_en        timestamptz not null default now(),
  constraint contacto_minimo check (telefono is not null or email is not null)
);
create index on consultas (inmobiliaria_id, atendida, creado_en desc);

create table eventos_contacto (                   -- RF-042: sin datos personales
  id               bigint generated always as identity primary key,
  inmobiliaria_id  uuid not null references inmobiliarias,
  propiedad_id     uuid not null references propiedades on delete cascade,
  canal            text not null check (canal in ('whatsapp')),
  creado_en        timestamptz not null default now()
);

create table limites_frecuencia (                 -- antispam; IP solo como hash con sal
  clave_hash  text not null,
  accion      text not null,
  ventana     timestamptz not null,
  conteo      int not null default 1,
  primary key (clave_hash, accion, ventana)
);

create table valores_uf (fecha date primary key, valor numeric(10,2) not null);   -- A-10
```

### Comunas iniciales (A-07)
Se cargan como datos (seed), región "Maule": Curicó, Teno, Romeral, Molina, Sagrada Familia, Rauco.
Agregar Hualañé, Licantén, Vichuquén, Talca u otras es insertar filas. Los sectores se cargan
por comuna a medida que se definen (el campo es opcional).

## Funciones y triggers

```sql
-- ¿El usuario actual es miembro de esta inmobiliaria?
create function es_miembro(inm uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from miembros where user_id = auth.uid() and inmobiliaria_id = inm)
$$;

-- Regla pública de visibilidad (RF-030)
create function es_visible(p propiedades) returns boolean
language sql stable security definer set search_path = public as $$
  select p.publicada and (
    p.estado in ('proximamente','disponible','reservada')
    or p.estado_desde > now() - make_interval(days =>
         (select dias_visible_cerrada from inmobiliarias where id = p.inmobiliaria_id)))
$$;
```

- `trg_estado_evento` (AFTER UPDATE OF estado, AFTER INSERT en `propiedades`): inserta en `eventos_estado` con `auth.uid()` y actualiza `estado_desde`.
  (`estado_desde` se fija en un BEFORE trigger para que la fila y el evento usen la misma hora).
- `trg_actualizado_en`: mantiene `actualizado_en`.
- `trg_inmobiliaria_coherente` en `ambientes`, `medios`, `propiedades_privado`, `consultas`, `eventos_*`: exige que `inmobiliaria_id` sea igual al de la propiedad (evita filas cruzadas).
- `guardar_propiedad(datos jsonb, privado jsonb)` (security invoker): inserta/actualiza ambas tablas en una transacción y calcula `lat_aprox/lng_aprox` (desplazamiento determinístico a partir del `id`, hasta ~300 m).
- `puede_publicarse(propiedad_id)`: valida mínimos de CA-11.3; `publicar()` la usa.
- `registrar_consulta(propiedad_codigo int, nombre, telefono, email, mensaje, consentimiento, ip_hash)` (security definer, ejecutable por anon): valida, aplica límite 5/hora por `ip_hash`, comprueba que la propiedad sea visible y deriva `inmobiliaria_id` de la propiedad (el cliente nunca lo manda).
- `registrar_contacto(propiedad_codigo int, canal)`: igual, con límite más alto.

## Vista pública

```sql
-- Valor UF vigente: el del día o, si falta, el último conocido (RF-012)
create function uf_vigente() returns table (fecha date, valor numeric)
language sql stable as $$
  select fecha, valor from valores_uf where fecha <= current_date order by fecha desc limit 1
$$;

create view v_catalogo with (security_invoker = true) as
select p.id, p.codigo, p.slug, p.inmobiliaria_id, p.operacion, p.tipo, p.titulo,
       p.precio, p.moneda,
       case p.moneda when 'CLP' then p.precio else round(p.precio * u.valor) end           as precio_clp,
       case p.moneda when 'UF'  then p.precio else round(p.precio / u.valor, 2) end        as precio_uf,
       u.fecha as fecha_uf, u.valor as valor_uf,
       p.gastos_comunes,
       p.dormitorios, p.banos, p.estacionamientos, p.acepta_mascotas,
       p.comuna_id, c.nombre as comuna, p.sector_id, s.nombre as sector,
       p.estado, p.estado_desde, p.publicada_en,
       m.path_miniatura as portada
from propiedades p
join comunas c on c.id = p.comuna_id
left join sectores s on s.id = p.sector_id
left join medios m on m.id = p.portada_medio_id
cross join uf_vigente() u;
```

Los precios equivalentes se **calculan al consultar**, no se guardan: así nunca quedan desactualizados.
Con ~200 propiedades por inmobiliaria, filtrar sobre la columna calculada es suficientemente rápido.

## Políticas RLS

| Tabla | anon (público) | authenticated miembro | Otros |
|-------|----------------|-----------------------|-------|
| `inmobiliarias` | SELECT columnas públicas vía vista `v_inmobiliaria_publica` | SELECT y UPDATE la propia | — |
| `miembros` | — | SELECT propias filas | Alta solo con service_role (nosotros) |
| `comunas`, `sectores`, `valores_uf` | SELECT | SELECT | Escritura solo service_role |
| `propiedades` | SELECT si `es_visible(propiedades)` | ALL si `es_miembro(inmobiliaria_id)` | — |
| `propiedades_privado` | **nada** | ALL si `es_miembro` | — |
| `ambientes`, `medios` | SELECT si la propiedad es visible | ALL si `es_miembro` | — |
| `eventos_estado` | nada | SELECT si `es_miembro` (INSERT solo por trigger) | — |
| `consultas` | nada (solo RPC) | SELECT, UPDATE, DELETE si `es_miembro` | — |
| `eventos_contacto` | nada (solo RPC) | SELECT si `es_miembro` | — |
| `limites_frecuencia` | nada | nada | Solo funciones security definer |

**Storage** bucket `medios` (público para lectura):
INSERT/UPDATE/DELETE si `es_miembro(((storage.foldername(name))[1])::uuid)`.

## Cambios al implementar (2026-12-12)
- **Desplazamiento aleatorio guardado** (ADR-005): `propiedades_privado` agrega `desp_angulo` y `desp_metros` (100–280 m),
  generados al crear. Derivarlo del `id` (público) habría permitido revertir el desplazamiento y obtener el punto exacto.
  Por lo mismo, el cálculo vive solo en la base (`punto_aproximado`, usado por `guardar_propiedad`); no hay `dominio/ubicacion.ts`.
- **Comunas en la migración 1**, no en `seed.sql`: son datos de referencia que también necesita producción. Id = código CUT.
- **Publicar**: no hay función `publicar()`. Un trigger (`trg_validar_publicacion`) impide `publicada = true` si
  `faltantes_para_publicar(id)` no está vacío; `puede_publicarse(id)` la envuelve. Así la regla se cumple por cualquier vía.
- `registrar_contacto` recibe también `ip_hash` (límite 30/hora). Errores: `P0404` propiedad no visible, `P0429` límite.
- Extras de integridad: el sector debe ser de la comuna (FK compuesta); la portada debe ser un medio de la misma propiedad;
  un medio solo puede ir en un ambiente de su propiedad; no se puede cambiar `inmobiliaria_id` de una propiedad.
- Permisos por columna: el admin solo edita las columnas de HU-16 en `inmobiliarias` y las de atención en `consultas`.
- `guardar_propiedad` devuelve `table (id, codigo)` y rechaza editar propiedades de otra inmobiliaria aunque sean públicas (legibles por RLS).
- `historial_estado(propiedad_id)` (migración 6): historial con el correo de quien hizo el cambio (CA-13.3), solo para miembros.
- Migración 7 (2026-12-13): trigger `trg_minimo_fotos_publicada` en `medios` (CA-11.7; error con hint `minimo_fotos`) y
  `purgar_consultas_vencidas()` programada a diario con pg_cron (CA-14.6). La purga corre dentro de la base: no requiere claves en la app.
- Migraciones 8 a 10 (2026-12-13): `perfil_propiedad(codigo, inmobiliaria)` para sugerencias de CA-03.5 (solo comuna, tipo y
  operación); `aviso_consulta(id)` para el correo de CA-06.4 (solo consultas de los últimos 10 minutos); `uf_vigente()` usa la
  fecha de Chile.
- `v_catalogo` usa `left join` con el valor UF (si aún no hay ninguno, el catálogo no queda vacío) y agrega `orden_estado` (CA-01.3).

## Pruebas obligatorias (pgTAP)
1. Con dos inmobiliarias A y B: un admin de A no lee, inserta, actualiza ni borra nada de B en ninguna tabla ni en storage.
2. anon no ve propiedades no publicadas, ni `propiedades_privado`, ni consultas.
3. anon ve una arrendada con `estado_desde` = hace N−1 días y no la ve con N+1 días.
4. CHECK: una propiedad de venta no puede quedar `arrendada`.
5. Cambiar estado genera exactamente un evento con el usuario correcto.
6. `registrar_consulta` rechaza la sexta consulta en una hora desde el mismo `ip_hash` y rechaza propiedades no visibles.
7. Insertar un medio con `inmobiliaria_id` distinto al de su propiedad falla.
8. `v_catalogo` convierte bien UF→pesos y pesos→UF, y usa el último valor UF si falta el del día.
