-- T-034 · CA-13.3: el historial muestra quién hizo cada cambio. auth.users no es legible por RLS,
-- así que esta función entrega el correo solo a miembros de la inmobiliaria de la propiedad.
create function historial_estado(p_id uuid)
returns table (id bigint, estado_anterior estado_t, estado_nuevo estado_t, creado_en timestamptz, correo text)
language sql stable security definer set search_path = public as $$
  select e.id, e.estado_anterior, e.estado_nuevo, e.creado_en, u.email::text
  from eventos_estado e
  left join auth.users u on u.id = e.usuario_id
  where e.propiedad_id = p_id and es_miembro(e.inmobiliaria_id)
  order by e.creado_en desc, e.id desc
$$;
revoke execute on function historial_estado(uuid) from public, anon;
grant execute on function historial_estado(uuid) to authenticated;
