-- T-007 · Migración 5: vistas públicas y funciones RPC (RF-012, RF-021, RF-041, RF-042, CA-11.3)

-- Columnas públicas de la inmobiliaria (sin correo de contacto). Se ejecuta como su dueño.
create view v_inmobiliaria_publica as
select id, nombre, slug, dominio, whatsapp, logo_path, color_primario, permite_venta, es_demo
from inmobiliarias;
grant select on v_inmobiliaria_publica to anon, authenticated;

-- Catálogo con precio en ambas monedas calculado al consultar (RF-012). Respeta RLS del que consulta.
create view v_catalogo with (security_invoker = true) as
select p.id, p.codigo, p.slug, p.inmobiliaria_id, p.operacion, p.tipo, p.titulo,
       p.precio, p.moneda,
       case p.moneda when 'CLP' then p.precio else round(p.precio * u.valor) end      as precio_clp,
       case p.moneda when 'UF'  then p.precio else round(p.precio / u.valor, 2) end   as precio_uf,
       u.fecha as fecha_uf, u.valor as valor_uf,
       p.gastos_comunes,
       p.dormitorios, p.banos, p.estacionamientos, p.acepta_mascotas,
       p.comuna_id, c.nombre as comuna, p.sector_id, s.nombre as sector,
       p.estado, p.estado_desde, p.publicada, p.publicada_en,
       case p.estado when 'disponible' then 1 when 'proximamente' then 2 when 'reservada' then 3 else 4 end
         as orden_estado,                                                          -- CA-01.3
       m.path_miniatura as portada
from propiedades p
join comunas c on c.id = p.comuna_id
left join sectores s on s.id = p.sector_id
left join medios m on m.id = p.portada_medio_id
left join lateral uf_vigente() u on true;
grant select on v_catalogo to anon, authenticated;

-- Punto aproximado: desplaza el exacto `metros` en dirección `angulo` (RF-021, ADR-005)
create function punto_aproximado(lat double precision, lng double precision,
                                 angulo double precision, metros double precision,
                                 out lat_aprox double precision, out lng_aprox double precision)
language sql immutable as $$
  select lat + metros * cos(angulo) / 111320.0,
         lng + metros * sin(angulo) / (111320.0 * cos(radians(lat)))
$$;

-- Guarda propiedad + datos privados en una transacción. security invoker: aplica la RLS del admin.
-- Claves de `datos` ausentes conservan su valor actual (o el valor por defecto al crear).
create function guardar_propiedad(datos jsonb, privado jsonb) returns table (id uuid, codigo int)
language plpgsql security invoker set search_path = public as $$
declare
  p  propiedades;
  pv propiedades_privado;
  aprox record;
begin
  if datos ? 'id' and datos->>'id' is not null then
    select * into p from propiedades where propiedades.id = (datos->>'id')::uuid for update;
    -- una propiedad pública de otra inmobiliaria es legible, pero no editable
    if not found or not es_miembro(p.inmobiliaria_id) then
      raise exception 'Propiedad no encontrada' using errcode = 'P0002';
    end if;
    select * into pv from propiedades_privado where propiedad_id = p.id for update;
    p  := jsonb_populate_record(p, datos - 'id' - 'inmobiliaria_id' - 'codigo' - 'estado' - 'publicada');
    pv := jsonb_populate_record(pv, privado - 'propiedad_id' - 'inmobiliaria_id' - 'desp_angulo' - 'desp_metros');
  else
    p := jsonb_populate_record(null::propiedades, datos);
    p.id := gen_random_uuid();
    pv := jsonb_populate_record(null::propiedades_privado, privado - 'desp_angulo' - 'desp_metros');
    pv.desp_angulo := random() * 2 * pi();
    pv.desp_metros := 100 + random() * 180;
  end if;

  aprox := punto_aproximado(pv.lat, pv.lng, pv.desp_angulo, pv.desp_metros);

  if datos ? 'id' and datos->>'id' is not null then
    update propiedades set
      slug = p.slug, operacion = p.operacion, tipo = p.tipo, titulo = p.titulo, descripcion = p.descripcion,
      precio = p.precio, moneda = p.moneda, gastos_comunes = p.gastos_comunes,
      m2_construidos = p.m2_construidos, m2_terreno = p.m2_terreno,
      dormitorios = p.dormitorios, banos = p.banos, estacionamientos = p.estacionamientos,
      bodega = p.bodega, patio = p.patio, amoblado = p.amoblado, acepta_mascotas = p.acepta_mascotas,
      disponible_desde = p.disponible_desde, renta_minima = p.renta_minima,
      requiere_aval = p.requiere_aval, meses_garantia = p.meses_garantia,
      comuna_id = p.comuna_id, sector_id = p.sector_id,
      lat_aprox = aprox.lat_aprox, lng_aprox = aprox.lng_aprox,
      plano_path = p.plano_path, video_url = p.video_url, portada_medio_id = p.portada_medio_id
    where propiedades.id = p.id;
    update propiedades_privado set
      direccion_exacta = pv.direccion_exacta, lat = pv.lat, lng = pv.lng, notas_internas = pv.notas_internas
    where propiedad_id = p.id;
  else
    insert into propiedades (id, inmobiliaria_id, slug, operacion, tipo, titulo, descripcion,
      precio, moneda, gastos_comunes, m2_construidos, m2_terreno, dormitorios, banos,
      estacionamientos, bodega, patio, amoblado, acepta_mascotas, disponible_desde,
      renta_minima, requiere_aval, meses_garantia, comuna_id, sector_id, lat_aprox, lng_aprox,
      video_url)                                                              -- CA-11.2: nace borrador
    values (p.id, p.inmobiliaria_id, p.slug, coalesce(p.operacion, 'arriendo'), p.tipo, p.titulo, p.descripcion,
      p.precio, coalesce(p.moneda, 'CLP'), p.gastos_comunes, p.m2_construidos, p.m2_terreno, p.dormitorios, p.banos,
      coalesce(p.estacionamientos, 0), coalesce(p.bodega, false), coalesce(p.patio, false),
      coalesce(p.amoblado, false), coalesce(p.acepta_mascotas, 'consultar'), p.disponible_desde,
      p.renta_minima, p.requiere_aval, p.meses_garantia, p.comuna_id, p.sector_id,
      aprox.lat_aprox, aprox.lng_aprox, p.video_url);
    insert into propiedades_privado (propiedad_id, inmobiliaria_id, direccion_exacta, lat, lng,
      notas_internas, desp_angulo, desp_metros)
    values (p.id, p.inmobiliaria_id, pv.direccion_exacta, pv.lat, pv.lng,
      pv.notas_internas, pv.desp_angulo, pv.desp_metros);
  end if;

  return query select pr.id, pr.codigo from propiedades pr where pr.id = p.id;
end $$;

-- Lo que falta para publicar (CA-11.3). Los demás mínimos ya son NOT NULL en la tabla.
create function faltantes_para_publicar(p_id uuid) returns text[]
language sql stable security definer set search_path = public as $$
  select array_remove(array[
    case when not exists (select 1 from propiedades_privado where propiedad_id = p_id)
         then 'ubicación' end,
    case when (select count(*) from medios where propiedad_id = p_id and tipo = 'foto') < 3
         then 'al menos 3 fotos' end
  ], null)
$$;

create function puede_publicarse(p_id uuid) returns boolean
language sql stable set search_path = public as $$
  select cardinality(faltantes_para_publicar(p_id)) = 0
$$;

-- La base impone los mínimos aunque se intente publicar por otra vía.
create function trg_validar_publicacion() returns trigger
language plpgsql set search_path = public as $$
declare
  faltan text[];
begin
  if new.publicada and (tg_op = 'INSERT' or not old.publicada) then
    faltan := faltantes_para_publicar(new.id);
    if cardinality(faltan) > 0 then
      raise exception 'No se puede publicar: falta %', array_to_string(faltan, ', ')
        using errcode = 'P0001', hint = 'faltantes_para_publicar';
    end if;
  end if;
  return new;
end $$;
create trigger trg_validar_publicacion before insert or update of publicada on propiedades
  for each row execute function trg_validar_publicacion();

-- Límite de frecuencia por clave (hash de IP con sal) y acción, en ventanas de 1 hora.
create function consumir_limite(p_clave text, p_accion text, p_maximo int) returns void
language plpgsql security definer set search_path = public as $$
declare
  n int;
begin
  delete from limites_frecuencia where ventana < now() - interval '1 day';
  insert into limites_frecuencia as l (clave_hash, accion, ventana)
  values (p_clave, p_accion, date_trunc('hour', now()))
  on conflict (clave_hash, accion, ventana) do update set conteo = l.conteo + 1
  returning conteo into n;
  if n > p_maximo then
    raise exception 'Demasiados intentos; intenta más tarde' using errcode = 'P0429';
  end if;
end $$;
revoke execute on function consumir_limite(text, text, int) from public, anon, authenticated;

-- Propiedad visible por código o error (no revela si existe pero está oculta).
create function propiedad_visible(p_codigo int) returns propiedades
language plpgsql stable security definer set search_path = public as $$
declare
  p propiedades;
begin
  select * into p from propiedades where codigo = p_codigo;
  if not found or not es_visible(p) then
    raise exception 'Propiedad no disponible' using errcode = 'P0404';
  end if;
  return p;
end $$;
revoke execute on function propiedad_visible(int) from public, anon, authenticated;

-- Consulta del formulario público (RF-041). El cliente nunca envía inmobiliaria_id.
create function registrar_consulta(propiedad_codigo int, nombre text, telefono text, email text,
                                   mensaje text, consentimiento boolean, ip_hash text)
returns uuid
language plpgsql security definer set search_path = public as $$
declare
  p propiedades;
  nueva uuid;
begin
  p := propiedad_visible(propiedad_codigo);
  perform consumir_limite(ip_hash, 'consulta', 5);
  insert into consultas (inmobiliaria_id, propiedad_id, nombre, telefono, email, mensaje, consentimiento)
  values (p.inmobiliaria_id, p.id, trim(nombre), nullif(trim(telefono), ''), nullif(trim(email), ''),
          nullif(trim(mensaje), ''), coalesce(consentimiento, false))
  returning id into nueva;
  return nueva;
end $$;

-- Conteo anónimo de toques a WhatsApp (RF-042): sin datos personales.
create function registrar_contacto(propiedad_codigo int, canal text, ip_hash text) returns void
language plpgsql security definer set search_path = public as $$
declare
  p propiedades;
begin
  p := propiedad_visible(propiedad_codigo);
  perform consumir_limite(ip_hash, 'contacto', 30);
  insert into eventos_contacto (inmobiliaria_id, propiedad_id, canal) values (p.inmobiliaria_id, p.id, canal);
end $$;

grant execute on function registrar_consulta(int, text, text, text, text, boolean, text) to anon, authenticated;
grant execute on function registrar_contacto(int, text, text) to anon, authenticated;
