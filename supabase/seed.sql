-- T-008 · Datos de desarrollo: 2 inmobiliarias (A y B), 2 admins, sectores, propiedades y valores UF.
-- Solo para entorno local. Usuarios: admin-a@ejemplo.cl / admin-b@ejemplo.cl, clave "clave-dev-123".

-- B es de demostración para probar el aviso de CA-17.2 (T-083)
insert into inmobiliarias (id, nombre, slug, dominio, whatsapp, email_contacto, es_demo) values
  ('aaaaaaaa-0000-4000-8000-000000000001', 'Inmobiliaria A (dev)', 'inmobiliaria-a', 'a.localhost', '56900000001', 'contacto-a@ejemplo.cl', false),
  ('bbbbbbbb-0000-4000-8000-000000000002', 'Inmobiliaria B (dev)', 'inmobiliaria-b', 'b.localhost', '56900000002', 'contacto-b@ejemplo.cl', true);

insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change)
select '00000000-0000-0000-0000-000000000000', u.id, 'authenticated', 'authenticated', u.email,
  extensions.crypt('clave-dev-123', extensions.gen_salt('bf')), now(),
  '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', ''
from (values ('aaaaaaaa-1111-4000-8000-000000000001'::uuid, 'admin-a@ejemplo.cl'),
             ('bbbbbbbb-1111-4000-8000-000000000002'::uuid, 'admin-b@ejemplo.cl')) as u(id, email);

insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
select gen_random_uuid(), id, id::text, jsonb_build_object('sub', id::text, 'email', email), 'email', now(), now(), now()
from auth.users where email in ('admin-a@ejemplo.cl', 'admin-b@ejemplo.cl');

insert into miembros (user_id, inmobiliaria_id) values
  ('aaaaaaaa-1111-4000-8000-000000000001', 'aaaaaaaa-0000-4000-8000-000000000001'),
  ('bbbbbbbb-1111-4000-8000-000000000002', 'bbbbbbbb-0000-4000-8000-000000000002');

insert into sectores (comuna_id, nombre) values
  (7301, 'Centro'), (7301, 'Sector Norte'), (7301, 'Sector Oriente'), (7304, 'Centro'), (7308, 'Centro');

-- fechas de Chile (la base corre en UTC)
insert into valores_uf (fecha, valor)
select (now() at time zone 'America/Santiago')::date - d, v
from (values (2, 39480.55), (1, 39490.10), (0, 39500.12)) as t(d, v);

-- Propiedades: (inmobiliaria, operación, tipo, título, precio, moneda, dorm, baños, comuna, estado, publicada)
do $$
declare
  r record;
  nueva record;
  i int;
  portada uuid;
begin
  for r in select * from (values
    ('aaaaaaaa-0000-4000-8000-000000000001'::uuid, 'arriendo', 'casa', 'Casa 3D2B con patio, Centro', 450000, 'CLP', 3, 2, 7301, 'disponible', true),
    ('aaaaaaaa-0000-4000-8000-000000000001', 'arriendo', 'departamento', 'Depto 2D1B cerca del centro', 320000, 'CLP', 2, 1, 7301, 'reservada', true),
    ('aaaaaaaa-0000-4000-8000-000000000001', 'arriendo', 'casa', 'Casa 4D2B en Molina', 550000, 'CLP', 4, 2, 7304, 'proximamente', true),
    ('aaaaaaaa-0000-4000-8000-000000000001', 'arriendo', 'casa', 'Casa 2D1B recién arrendada', 380000, 'CLP', 2, 1, 7308, 'arrendada', true),
    ('aaaaaaaa-0000-4000-8000-000000000001', 'venta', 'casa', 'Casa 3D2B en venta, Sector Norte', 3200, 'UF', 3, 2, 7301, 'disponible', true),
    ('aaaaaaaa-0000-4000-8000-000000000001', 'venta', 'departamento', 'Depto 3D2B borrador', 2800, 'UF', 3, 2, 7301, 'proximamente', false),
    ('bbbbbbbb-0000-4000-8000-000000000002', 'arriendo', 'casa', 'Casa de B en Romeral', 400000, 'CLP', 3, 1, 7306, 'disponible', true),
    ('bbbbbbbb-0000-4000-8000-000000000002', 'venta', 'casa', 'Casa de B en Teno', 2500, 'UF', 3, 2, 7308, 'disponible', true)
  ) as t(inm, operacion, tipo, titulo, precio, moneda, dorm, banos, comuna, estado, publicada)
  loop
    select * into nueva from guardar_propiedad(
      jsonb_build_object('inmobiliaria_id', r.inm, 'operacion', r.operacion, 'tipo', r.tipo,
        'titulo', r.titulo, 'precio', r.precio, 'moneda', r.moneda, 'dormitorios', r.dorm,
        'banos', r.banos, 'comuna_id', r.comuna,
        'slug', r.tipo || '-' || r.dorm || 'd' || r.banos || 'b'),
      jsonb_build_object('direccion_exacta', 'Calle Ficticia ' || (100 + r.dorm * 10),
        'lat', -34.985 + r.dorm * 0.001, 'lng', -71.239 - r.banos * 0.001));

    for i in 1..3 loop
      insert into medios (inmobiliaria_id, propiedad_id, path, path_miniatura, orden)
      values (r.inm, nueva.id, r.inm || '/' || nueva.id || '/foto-' || i || '.webp',
              r.inm || '/' || nueva.id || '/foto-' || i || '-min.webp', i)
      returning id into portada;
    end loop;

    update propiedades set estado = r.estado::estado_t, publicada = r.publicada,
      portada_medio_id = portada where id = nueva.id;
  end loop;
end $$;
