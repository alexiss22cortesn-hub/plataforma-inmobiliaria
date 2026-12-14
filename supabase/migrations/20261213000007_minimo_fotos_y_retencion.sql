-- T-036 · CA-11.7: una propiedad publicada no puede quedar con menos de 3 fotos.
-- T-065 · CA-14.6: las consultas atendidas se eliminan 12 meses después de atendidas (RNF-04).

create function trg_minimo_fotos_publicada() returns trigger
language plpgsql set search_path = public as $$
begin
  if old.tipo = 'foto' and (tg_op = 'DELETE' or new.tipo <> 'foto') then
    -- En un borrado en cascada de la propiedad, la propiedad ya no existe y no se bloquea.
    perform 1 from propiedades where id = old.propiedad_id and publicada;
    if found and (select count(*) from medios
                  where propiedad_id = old.propiedad_id and tipo = 'foto' and id <> old.id) < 3 then
      raise exception 'Una propiedad publicada necesita al menos 3 fotos; despublícala o sube otra antes de borrar esta'
        using errcode = 'P0001', hint = 'minimo_fotos';
    end if;
  end if;
  return case when tg_op = 'DELETE' then old else new end;
end $$;
create trigger trg_minimo_fotos_publicada before delete or update of tipo on medios
  for each row execute function trg_minimo_fotos_publicada();

-- Retención: se ejecuta a diario con pg_cron, dentro de la base (sin claves en la app).
create function purgar_consultas_vencidas() returns int
language sql security definer set search_path = public as $$
  with borradas as (
    delete from consultas where atendida and atendida_en < now() - interval '12 months' returning 1
  )
  select count(*)::int from borradas
$$;
revoke execute on function purgar_consultas_vencidas() from public, anon, authenticated;

create extension if not exists pg_cron;
select cron.schedule('purgar-consultas-vencidas', '15 7 * * *', 'select public.purgar_consultas_vencidas()');
