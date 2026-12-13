-- Pruebas 1, 2 y 7 de data-model.md: aislamiento entre inmobiliarias, anon y coherencia de filas.
begin;
create extension if not exists pgtap with schema extensions;
select plan(25);

-- Fixtures (como postgres, sin RLS)
insert into auth.users (id, email) values
  ('00000000-0000-4000-a000-00000000000a', 'prueba-a@ejemplo.cl'),
  ('00000000-0000-4000-a000-00000000000b', 'prueba-b@ejemplo.cl');
insert into inmobiliarias (id, nombre, slug, whatsapp) values
  ('10000000-0000-4000-a000-00000000000a', 'Prueba A', 'prueba-a', '56911111111'),
  ('10000000-0000-4000-a000-00000000000b', 'Prueba B', 'prueba-b', '56922222222');
insert into miembros (user_id, inmobiliaria_id) values
  ('00000000-0000-4000-a000-00000000000a', '10000000-0000-4000-a000-00000000000a'),
  ('00000000-0000-4000-a000-00000000000b', '10000000-0000-4000-a000-00000000000b');
insert into propiedades (id, inmobiliaria_id, slug, tipo, titulo, precio, dormitorios, banos, comuna_id, lat_aprox, lng_aprox) values
  ('20000000-0000-4000-a000-0000000000a1', '10000000-0000-4000-a000-00000000000a', 'casa', 'casa', 'A borrador', 1000, 2, 1, 7301, -35, -71),
  ('20000000-0000-4000-a000-0000000000b1', '10000000-0000-4000-a000-00000000000b', 'casa', 'casa', 'B borrador', 1000, 2, 1, 7301, -35, -71);
insert into propiedades_privado (propiedad_id, inmobiliaria_id, direccion_exacta, lat, lng) values
  ('20000000-0000-4000-a000-0000000000a1', '10000000-0000-4000-a000-00000000000a', 'Calle A 1', -35, -71),
  ('20000000-0000-4000-a000-0000000000b1', '10000000-0000-4000-a000-00000000000b', 'Calle B 1', -35, -71);
insert into ambientes (id, inmobiliaria_id, propiedad_id, tipo, nombre, orden) values
  ('30000000-0000-4000-a000-0000000000b1', '10000000-0000-4000-a000-00000000000b', '20000000-0000-4000-a000-0000000000b1', 'living', 'Living', 1);
insert into consultas (inmobiliaria_id, propiedad_id, nombre, telefono, consentimiento) values
  ('10000000-0000-4000-a000-00000000000b', '20000000-0000-4000-a000-0000000000b1', 'Cliente B', '+56933333333', true);
insert into eventos_contacto (inmobiliaria_id, propiedad_id, canal) values
  ('10000000-0000-4000-a000-00000000000b', '20000000-0000-4000-a000-0000000000b1', 'whatsapp');

-- ===== Prueba 1: el admin de A no lee, inserta, actualiza ni borra nada de B =====
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-a000-00000000000a","role":"authenticated"}', true);

select is((select count(*) from propiedades where inmobiliaria_id = '10000000-0000-4000-a000-00000000000b')::int, 0, 'A no lee propiedades no públicas de B');
select is((select count(*) from propiedades_privado where inmobiliaria_id = '10000000-0000-4000-a000-00000000000b')::int, 0, 'A no lee datos privados de B');
select is((select count(*) from ambientes where inmobiliaria_id = '10000000-0000-4000-a000-00000000000b')::int, 0, 'A no lee ambientes no públicos de B');
select is((select count(*) from consultas where inmobiliaria_id = '10000000-0000-4000-a000-00000000000b')::int, 0, 'A no lee consultas de B');
select is((select count(*) from eventos_estado where inmobiliaria_id = '10000000-0000-4000-a000-00000000000b')::int, 0, 'A no lee eventos de estado de B');
select is((select count(*) from eventos_contacto where inmobiliaria_id = '10000000-0000-4000-a000-00000000000b')::int, 0, 'A no lee eventos de contacto de B');
select is((select count(*) from inmobiliarias where id = '10000000-0000-4000-a000-00000000000b')::int, 0, 'A no lee la fila de B en inmobiliarias');
select is((select count(*) from miembros where inmobiliaria_id = '10000000-0000-4000-a000-00000000000b')::int, 0, 'A no lee miembros de B');
select is((select count(*) from propiedades where inmobiliaria_id = '10000000-0000-4000-a000-00000000000a')::int, 1, 'A sí lee su propia propiedad en borrador');
select is((select count(*) from historial_estado('20000000-0000-4000-a000-0000000000b1'))::int, 0, 'A no lee el historial (ni correos) de B');

select throws_ok($$insert into propiedades (inmobiliaria_id, slug, tipo, titulo, precio, dormitorios, banos, comuna_id, lat_aprox, lng_aprox)
  values ('10000000-0000-4000-a000-00000000000b', 'x', 'casa', 'Intrusa', 1, 1, 1, 7301, -35, -71)$$, '42501', null, 'A no inserta propiedades en B');
select throws_ok($$insert into ambientes (inmobiliaria_id, propiedad_id, tipo, nombre, orden)
  values ('10000000-0000-4000-a000-00000000000b', '20000000-0000-4000-a000-0000000000b1', 'cocina', 'Cocina', 2)$$, '42501', null, 'A no inserta ambientes en B');
select throws_ok($$insert into storage.objects (bucket_id, name) values ('medios', '10000000-0000-4000-a000-00000000000b/x/foto.webp')$$,
  '42501', null, 'A no sube archivos a la carpeta de B');
select lives_ok($$insert into storage.objects (bucket_id, name) values ('medios', '10000000-0000-4000-a000-00000000000a/x/foto.webp')$$,
  'A sí sube archivos a su carpeta');

select throws_ok($$select guardar_propiedad('{"id":"20000000-0000-4000-a000-0000000000b1","titulo":"hackeada"}', '{}')$$,
  'P0002', null, 'A no edita propiedades de B con guardar_propiedad');
select is((select count(*) from historial_estado('20000000-0000-4000-a000-0000000000a1'))::int, 1, 'A sí lee su historial');

update propiedades set titulo = 'hackeada' where id = '20000000-0000-4000-a000-0000000000b1';
update propiedades_privado set direccion_exacta = 'hackeada' where propiedad_id = '20000000-0000-4000-a000-0000000000b1';
update inmobiliarias set nombre = 'hackeada' where id = '10000000-0000-4000-a000-00000000000b';
update consultas set atendida = true where inmobiliaria_id = '10000000-0000-4000-a000-00000000000b';
delete from ambientes where id = '30000000-0000-4000-a000-0000000000b1';
delete from consultas where inmobiliaria_id = '10000000-0000-4000-a000-00000000000b';
delete from propiedades where id = '20000000-0000-4000-a000-0000000000b1';

reset role;
select is((select titulo from propiedades where id = '20000000-0000-4000-a000-0000000000b1'), 'B borrador', 'A no actualiza ni borra propiedades de B');
select is((select direccion_exacta from propiedades_privado where propiedad_id = '20000000-0000-4000-a000-0000000000b1'), 'Calle B 1', 'A no actualiza datos privados de B');
select is((select nombre from inmobiliarias where id = '10000000-0000-4000-a000-00000000000b'), 'Prueba B', 'A no actualiza la inmobiliaria B');
select is((select count(*) from consultas where inmobiliaria_id = '10000000-0000-4000-a000-00000000000b' and not atendida)::int, 1, 'A no atiende ni borra consultas de B');
select is((select count(*) from ambientes where id = '30000000-0000-4000-a000-0000000000b1')::int, 1, 'A no borra ambientes de B');

-- ===== Prueba 2: anon no ve borradores, datos privados ni consultas =====
set local role anon;
select set_config('request.jwt.claims', '{"role":"anon"}', true);
select is((select count(*) from propiedades where id in ('20000000-0000-4000-a000-0000000000a1', '20000000-0000-4000-a000-0000000000b1'))::int, 0, 'anon no ve borradores');
select throws_ok('select * from propiedades_privado', '42501', null, 'anon no puede leer propiedades_privado');
select throws_ok('select * from consultas', '42501', null, 'anon no puede leer consultas');

-- ===== Prueba 7: un medio con inmobiliaria_id distinto al de su propiedad falla =====
reset role;
select throws_ok($$insert into medios (inmobiliaria_id, propiedad_id, path)
  values ('10000000-0000-4000-a000-00000000000b', '20000000-0000-4000-a000-0000000000a1', 'x.webp')$$,
  'P0001', 'inmobiliaria_id no coincide con el de la propiedad', 'medio con inmobiliaria cruzada falla');

select * from finish();
rollback;
