-- T-004 · Migración 2: propiedades y tablas dependientes (RF-001, RF-002, RF-032)

create table propiedades (
  id                uuid primary key default gen_random_uuid(),
  inmobiliaria_id   uuid not null references inmobiliarias,
  codigo            int  generated always as identity unique,      -- ADR-002: único en la plataforma
  slug              text not null,
  operacion         operacion_t not null default 'arriendo',
  tipo              tipo_propiedad_t not null,
  titulo            text not null check (char_length(titulo) <= 80),
  descripcion       text,
  precio            numeric(14,2) not null check (precio > 0),
  moneda            moneda_t not null default 'CLP',
  gastos_comunes    int check (gastos_comunes >= 0),
  m2_construidos    numeric(8,2) check (m2_construidos > 0),
  m2_terreno        numeric(10,2) check (m2_terreno > 0),
  dormitorios       smallint not null check (dormitorios >= 0),
  banos             smallint not null check (banos >= 0),
  estacionamientos  smallint not null default 0 check (estacionamientos >= 0),
  bodega            boolean not null default false,
  patio             boolean not null default false,
  amoblado          boolean not null default false,
  acepta_mascotas   tri_t not null default 'consultar',
  disponible_desde  date,
  renta_minima      int check (renta_minima >= 0),
  requiere_aval     boolean,
  meses_garantia    smallint check (meses_garantia >= 0),
  comuna_id         smallint not null references comunas,
  sector_id         int,
  lat_aprox         double precision not null,
  lng_aprox         double precision not null,
  plano_path        text,
  video_url         text,
  portada_medio_id  uuid,
  estado            estado_t not null default 'proximamente',
  estado_desde      timestamptz not null default now(),
  publicada         boolean not null default false,
  publicada_en      timestamptz,
  creado_en         timestamptz not null default now(),
  actualizado_en    timestamptz not null default now(),
  constraint sector_de_la_comuna foreign key (sector_id, comuna_id) references sectores (id, comuna_id),
  constraint estado_segun_operacion check (
    (operacion = 'arriendo' and estado <> 'vendida') or
    (operacion = 'venta'    and estado <> 'arrendada'))
);
create index on propiedades (inmobiliaria_id, publicada, estado);
create index on propiedades (inmobiliaria_id, operacion, comuna_id);

-- ADR-005: datos que nunca son públicos. El desplazamiento de la ubicación aproximada es
-- aleatorio y se guarda aquí: así no se puede deducir a partir de datos públicos (p. ej. el id).
create table propiedades_privado (
  propiedad_id     uuid primary key references propiedades on delete cascade,
  inmobiliaria_id  uuid not null references inmobiliarias,
  direccion_exacta text not null,
  lat              double precision not null check (lat between -90 and 90),
  lng              double precision not null check (lng between -180 and 180),
  notas_internas   text,
  desp_angulo      double precision not null default random() * 2 * pi(),
  desp_metros      double precision not null default 100 + random() * 180     -- 100 a 280 m
);
create index on propiedades_privado (inmobiliaria_id);

create table ambientes (
  id               uuid primary key default gen_random_uuid(),
  inmobiliaria_id  uuid not null references inmobiliarias,
  propiedad_id     uuid not null references propiedades on delete cascade,
  tipo             tipo_ambiente_t not null,
  nombre           text not null,
  orden            smallint not null,
  pos_x            numeric(5,2) check (pos_x between 0 and 100),
  pos_y            numeric(5,2) check (pos_y between 0 and 100)
);
create index on ambientes (propiedad_id, orden);
create index on ambientes (inmobiliaria_id);

create table medios (
  id               uuid primary key default gen_random_uuid(),
  inmobiliaria_id  uuid not null references inmobiliarias,
  propiedad_id     uuid not null references propiedades on delete cascade,
  ambiente_id      uuid references ambientes on delete set null,
  tipo             tipo_medio_t not null default 'foto',
  path             text not null,
  path_miniatura   text,
  ancho            int, alto int,
  orden            smallint not null default 0,
  creado_en        timestamptz not null default now()
);
create index on medios (propiedad_id, ambiente_id, orden);
create index on medios (inmobiliaria_id);
alter table propiedades add constraint portada_fk
  foreign key (portada_medio_id) references medios on delete set null deferrable initially deferred;

create table eventos_estado (
  id               bigint generated always as identity primary key,
  inmobiliaria_id  uuid not null references inmobiliarias,
  propiedad_id     uuid not null references propiedades on delete cascade,
  estado_anterior  estado_t,
  estado_nuevo     estado_t not null,
  usuario_id       uuid references auth.users on delete set null,
  creado_en        timestamptz not null default now()
);
create index on eventos_estado (propiedad_id, creado_en desc);
create index on eventos_estado (inmobiliaria_id, id);

create table consultas (
  id               uuid primary key default gen_random_uuid(),
  inmobiliaria_id  uuid not null references inmobiliarias,
  propiedad_id     uuid references propiedades on delete set null,
  nombre           text not null check (char_length(nombre) between 2 and 100),
  telefono         text check (char_length(telefono) <= 30),
  email            text check (char_length(email) <= 254),
  mensaje          text check (char_length(mensaje) <= 1000),
  consentimiento   boolean not null check (consentimiento),
  atendida         boolean not null default false,
  atendida_por     uuid references auth.users on delete set null,
  atendida_en      timestamptz,
  creado_en        timestamptz not null default now(),
  constraint contacto_minimo check (telefono is not null or email is not null)
);
create index on consultas (inmobiliaria_id, atendida, creado_en desc);
create index on consultas (propiedad_id);

create table eventos_contacto (
  id               bigint generated always as identity primary key,
  inmobiliaria_id  uuid not null references inmobiliarias,
  propiedad_id     uuid not null references propiedades on delete cascade,
  canal            text not null check (canal in ('whatsapp')),
  creado_en        timestamptz not null default now()
);
create index on eventos_contacto (inmobiliaria_id, propiedad_id);

create table limites_frecuencia (
  clave_hash  text not null,
  accion      text not null,
  ventana     timestamptz not null,
  conteo      int not null default 1,
  primary key (clave_hash, accion, ventana)
);
