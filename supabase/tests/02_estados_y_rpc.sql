-- Pruebas 3, 4, 5, 6 y 8 de data-model.md, más publicación (CA-11.3) y ubicación aproximada (RF-021).
begin;
create extension if not exists pgtap with schema extensions;
select plan(23);

insert into auth.users (id, email) values ('00000000-0000-4000-a000-00000000000a', 'prueba-a@ejemplo.cl');
insert into inmobiliarias (id, nombre, slug, whatsapp, dias_visible_cerrada) values
  ('10000000-0000-4000-a000-00000000000a', 'Prueba A', 'prueba-a', '56911111111', 7);
insert into miembros (user_id, inmobiliaria_id) values
  ('00000000-0000-4000-a000-00000000000a', '10000000-0000-4000-a000-00000000000a');

-- Propiedad de arriendo en pesos y de venta en UF, ambas publicadas con 3 fotos y datos privados.
insert into propiedades (id, inmobiliaria_id, codigo, slug, operacion, tipo, titulo, precio, moneda, dormitorios, banos, comuna_id, lat_aprox, lng_aprox)
overriding system value values
  ('20000000-0000-4000-a000-0000000000a1', '10000000-0000-4000-a000-00000000000a', 900001, 'casa', 'arriendo', 'casa', 'Arriendo', 400000, 'CLP', 2, 1, 7301, -35, -71),
  ('20000000-0000-4000-a000-0000000000a2', '10000000-0000-4000-a000-00000000000a', 900002, 'casa', 'venta', 'casa', 'Venta', 3, 'UF', 2, 1, 7301, -35, -71),
  ('20000000-0000-4000-a000-0000000000a3', '10000000-0000-4000-a000-00000000000a', 900003, 'casa', 'arriendo', 'casa', 'Borrador', 1, 'CLP', 2, 1, 7301, -35, -71);
insert into propiedades_privado (propiedad_id, inmobiliaria_id, direccion_exacta, lat, lng)
select id, inmobiliaria_id, 'Calle 1', -35, -71 from propiedades where inmobiliaria_id = '10000000-0000-4000-a000-00000000000a';
insert into medios (inmobiliaria_id, propiedad_id, path)
select p.inmobiliaria_id, p.id, 'f' || g || '.webp'
from propiedades p cross join generate_series(1, 3) g
where p.id in ('20000000-0000-4000-a000-0000000000a1', '20000000-0000-4000-a000-0000000000a2');
update propiedades set publicada = true
where id in ('20000000-0000-4000-a000-0000000000a1', '20000000-0000-4000-a000-0000000000a2');

-- ===== Publicación: mínimos de CA-11.3 impuestos por la base =====
select throws_like($$update propiedades set publicada = true where id = '20000000-0000-4000-a000-0000000000a3'$$,
  '%al menos 3 fotos%', 'no se publica con menos de 3 fotos');
select isnt((select publicada_en from propiedades where id = '20000000-0000-4000-a000-0000000000a1'), null, 'publicar fija publicada_en');

-- ===== Prueba 3: arrendada visible N-1 días, oculta N+1 días =====
update propiedades set estado = 'arrendada' where id = '20000000-0000-4000-a000-0000000000a1';
update propiedades set estado_desde = now() - interval '6 days' where id = '20000000-0000-4000-a000-0000000000a1';
set local role anon;
select set_config('request.jwt.claims', '{"role":"anon"}', true);
select is((select count(*) from propiedades where id = '20000000-0000-4000-a000-0000000000a1')::int, 1, 'anon ve arrendada de hace N-1 días');
reset role;
update propiedades set estado_desde = now() - interval '8 days' where id = '20000000-0000-4000-a000-0000000000a1';
set local role anon;
select is((select count(*) from propiedades where id = '20000000-0000-4000-a000-0000000000a1')::int, 0, 'anon no ve arrendada de hace N+1 días');
select is((select count(*) from medios where propiedad_id = '20000000-0000-4000-a000-0000000000a1')::int, 0, 'anon tampoco ve sus fotos');
reset role;

-- ===== Prueba 4: una propiedad de venta no puede quedar arrendada =====
select throws_ok($$update propiedades set estado = 'arrendada' where id = '20000000-0000-4000-a000-0000000000a2'$$,
  '23514', null, 'venta no puede quedar arrendada');
select throws_ok($$update propiedades set estado = 'vendida' where id = '20000000-0000-4000-a000-0000000000a3'$$,
  '23514', null, 'arriendo no puede quedar vendida');

-- ===== Prueba 5: cambiar estado genera exactamente un evento con el usuario correcto =====
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-a000-00000000000a","role":"authenticated"}', true);
update propiedades set estado = 'reservada' where id = '20000000-0000-4000-a000-0000000000a2';
update propiedades set titulo = 'Sin cambio de estado' where id = '20000000-0000-4000-a000-0000000000a2';
select results_eq(
  $$select estado_anterior::text, estado_nuevo::text, usuario_id from eventos_estado
    where propiedad_id = '20000000-0000-4000-a000-0000000000a2' and usuario_id is not null$$,
  $$values ('proximamente', 'reservada', '00000000-0000-4000-a000-00000000000a'::uuid)$$,
  'un solo evento, con estados y usuario correctos');
select is((select estado_desde from propiedades where id = '20000000-0000-4000-a000-0000000000a2'),
  (select creado_en from eventos_estado where propiedad_id = '20000000-0000-4000-a000-0000000000a2' and estado_nuevo = 'reservada'),
  'estado_desde y el evento usan la misma hora');
reset role;

-- ===== Prueba 6: registrar_consulta limita a 5 por hora y rechaza no visibles =====
set local role anon;
select lives_ok($$select registrar_consulta(900002, 'Cliente', '+56900000000', null, 'Hola', true, 'hash-ip-1')
                  from generate_series(1, 5)$$, 'se aceptan 5 consultas en una hora');
select throws_ok($$select registrar_consulta(900002, 'Cliente', '+56900000000', null, 'Hola', true, 'hash-ip-1')$$,
  'P0429', null, 'la sexta consulta en la hora se rechaza');
select throws_ok($$select registrar_consulta(900003, 'Cliente', '+56900000000', null, 'Hola', true, 'hash-ip-2')$$,
  'P0404', null, 'no acepta consultas de propiedades no visibles');
select throws_ok($$select registrar_consulta(900002, 'Cliente', '+56900000000', null, 'Hola', false, 'hash-ip-3')$$,
  '23514', null, 'exige consentimiento');
reset role;
select is((select count(*) from consultas where propiedad_id = '20000000-0000-4000-a000-0000000000a2')::int, 5,
  'las consultas quedan asociadas a la propiedad');

-- ===== CA-11.7: publicada no queda con menos de 3 fotos; despublicada sí se puede =====
select throws_like($$delete from medios where id = (select id from medios where propiedad_id = '20000000-0000-4000-a000-0000000000a2' limit 1)$$,
  '%al menos 3 fotos%', 'no se borra una foto si la publicada quedaría con menos de 3');
update propiedades set publicada = false where id = '20000000-0000-4000-a000-0000000000a2';
select lives_ok($$delete from medios where id = (select id from medios where propiedad_id = '20000000-0000-4000-a000-0000000000a2' limit 1)$$,
  'despublicada, la foto se puede borrar');
insert into medios (inmobiliaria_id, propiedad_id, path)
values ('10000000-0000-4000-a000-00000000000a', '20000000-0000-4000-a000-0000000000a2', 'f9.webp');
update propiedades set publicada = true where id = '20000000-0000-4000-a000-0000000000a2';

-- ===== CA-14.6: retención de consultas atendidas (12 meses) =====
update consultas set atendida = true, atendida_en = now() - interval '13 months'
where id = (select id from consultas where propiedad_id = '20000000-0000-4000-a000-0000000000a2' limit 1);
update consultas set atendida = true, atendida_en = now() - interval '11 months'
where id = (select id from consultas where propiedad_id = '20000000-0000-4000-a000-0000000000a2' and not atendida limit 1);
select is(purgar_consultas_vencidas(), 1, 'borra solo la consulta atendida hace más de 12 meses');
select is((select count(*) from consultas where propiedad_id = '20000000-0000-4000-a000-0000000000a2')::int, 4,
  'las demás consultas se conservan');
select is((select count(*) from cron.job where jobname = 'purgar-consultas-vencidas')::int, 1, 'la purga diaria está programada');

-- ===== Prueba 8: v_catalogo convierte y usa el último valor UF conocido =====
delete from valores_uf;
insert into valores_uf (fecha, valor) values (current_date - 3, 39000), (current_date - 1, 40000);
update propiedades set estado = 'disponible' where id = '20000000-0000-4000-a000-0000000000a1';
select results_eq(
  $$select codigo, precio_clp, precio_uf, fecha_uf from v_catalogo where codigo in (900001, 900002) order by codigo$$,
  $$values (900001, 400000::numeric, 10.00::numeric, current_date - 1), (900002, 120000::numeric, 3.00::numeric, current_date - 1)$$,
  'UF→pesos y pesos→UF con el último valor UF conocido');
insert into valores_uf values ((now() at time zone 'America/Santiago')::date + 1, 99999);
select isnt((select valor from uf_vigente()), 99999::numeric, 'no usa el valor UF de mañana (fecha de Chile, no UTC)');

-- ===== RF-021: punto aproximado entre 100 y 300 m del exacto y estable al reeditar =====
select * into temporary nueva from guardar_propiedad(
  '{"inmobiliaria_id":"10000000-0000-4000-a000-00000000000a","slug":"casa","tipo":"casa","titulo":"Nueva","precio":1,"dormitorios":1,"banos":1,"comuna_id":7301}',
  '{"direccion_exacta":"Calle 2","lat":-34.98,"lng":-71.24}');
select ok((select 111320 * sqrt(power(p.lat_aprox - -34.98, 2) + power((p.lng_aprox - -71.24) * cos(radians(-34.98)), 2))
           from propiedades p join nueva n on n.id = p.id) between 99 and 300, 'punto aproximado a 100-300 m del exacto');
create temporary table antes as select lat_aprox, lng_aprox from propiedades where id = (select id from nueva);
select guardar_propiedad(jsonb_build_object('id', (select id from nueva), 'titulo', 'Nueva editada'), '{}');
select results_eq($$select lat_aprox, lng_aprox from propiedades where id = (select id from nueva)$$,
  $$select lat_aprox, lng_aprox from antes$$, 'reeditar sin mover el punto mantiene la ubicación aproximada');

select * from finish();
rollback;
