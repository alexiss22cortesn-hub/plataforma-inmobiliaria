-- T-055 · CA-03.5: para una ficha que ya no es visible, sugerir propiedades de la misma comuna y tipo.
-- Entrega solo comuna, tipo y operación (nada privado ni identificable) de una propiedad de esa inmobiliaria.
create function perfil_propiedad(p_codigo int, p_inmobiliaria uuid)
returns table (comuna_id smallint, tipo tipo_propiedad_t, operacion operacion_t)
language sql stable security definer set search_path = public as $$
  select comuna_id, tipo, operacion from propiedades
  where codigo = p_codigo and inmobiliaria_id = p_inmobiliaria
$$;
revoke execute on function perfil_propiedad(int, uuid) from public;
grant execute on function perfil_propiedad(int, uuid) to anon, authenticated;
