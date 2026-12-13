-- T-003 · Migración 1: tipos, inmobiliarias, miembros, comunas, sectores, valores_uf (RF-001)

create type operacion_t      as enum ('arriendo', 'venta');
create type tipo_propiedad_t as enum ('casa', 'departamento');
create type estado_t         as enum ('proximamente', 'disponible', 'reservada', 'arrendada', 'vendida');
create type moneda_t         as enum ('CLP', 'UF');
create type tri_t            as enum ('si', 'no', 'consultar');
create type rol_t            as enum ('admin');
create type tipo_medio_t     as enum ('foto', 'panoramica', 'plano');
create type tipo_ambiente_t  as enum ('acceso','living','comedor','cocina','dormitorio','bano','patio','terraza','logia','estacionamiento','otro');

create table inmobiliarias (
  id                    uuid primary key default gen_random_uuid(),
  nombre                text not null,
  slug                  text not null unique,
  dominio               text unique,
  whatsapp              text not null check (whatsapp ~ '^[0-9]{8,15}$'),
  email_contacto        text,
  logo_path             text,
  color_primario        text default '#1f4e79',
  dias_visible_cerrada  int  not null default 7 check (dias_visible_cerrada between 0 and 60),
  permite_venta         boolean not null default true,
  es_demo               boolean not null default false,
  creado_en             timestamptz not null default now()
);

create table miembros (
  user_id         uuid not null references auth.users on delete cascade,
  inmobiliaria_id uuid not null references inmobiliarias on delete cascade,
  rol             rol_t not null default 'admin',
  creado_en       timestamptz not null default now(),
  primary key (user_id, inmobiliaria_id)
);
create index on miembros (inmobiliaria_id);

create table comunas (
  id     smallint primary key,            -- código único territorial (CUT)
  nombre text not null unique,
  region text not null
);

create table sectores (
  id        int generated always as identity primary key,
  comuna_id smallint not null references comunas,
  nombre    text not null,
  unique (comuna_id, nombre),
  unique (id, comuna_id)                  -- permite FK compuesta: el sector pertenece a la comuna
);

create table valores_uf (fecha date primary key, valor numeric(10,2) not null check (valor > 0));

-- Comunas iniciales (A-07): datos de referencia, necesarios en todos los entornos.
insert into comunas (id, nombre, region) values
  (7301, 'Curicó', 'Maule'),
  (7304, 'Molina', 'Maule'),
  (7305, 'Rauco', 'Maule'),
  (7306, 'Romeral', 'Maule'),
  (7307, 'Sagrada Familia', 'Maule'),
  (7308, 'Teno', 'Maule');
