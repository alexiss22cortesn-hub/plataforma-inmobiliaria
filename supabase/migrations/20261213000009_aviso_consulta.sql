-- T-062 · CA-06.4: datos para avisar por correo a la inmobiliaria de una consulta recién creada.
-- Solo quien creó la consulta conoce su id (lo devuelve registrar_consulta) y solo durante 10 minutos:
-- así el correo de contacto no queda expuesto al público y la app no necesita service_role.
create function aviso_consulta(p_consulta uuid)
returns table (email_contacto text, inmobiliaria text, codigo int, titulo text,
               nombre text, telefono text, email text, mensaje text)
language sql stable security definer set search_path = public as $$
  select i.email_contacto, i.nombre, p.codigo, p.titulo, c.nombre, c.telefono, c.email, c.mensaje
  from consultas c
  join inmobiliarias i on i.id = c.inmobiliaria_id
  left join propiedades p on p.id = c.propiedad_id
  where c.id = p_consulta and c.creado_en > now() - interval '10 minutes' and i.email_contacto is not null
$$;
revoke execute on function aviso_consulta(uuid) from public;
grant execute on function aviso_consulta(uuid) to anon, authenticated;
