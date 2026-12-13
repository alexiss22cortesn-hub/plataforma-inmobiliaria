-- T-005 · Migración 3: funciones base y triggers (RF-030, RF-032)

-- ¿El usuario actual es miembro de esta inmobiliaria? (ADR-002)
create function es_miembro(inm uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from miembros where user_id = auth.uid() and inmobiliaria_id = inm)
$$;

-- Regla pública de visibilidad (RF-030, ADR-004)
create function es_visible(p propiedades) returns boolean
language sql stable security definer set search_path = public as $$
  select p.publicada and (
    p.estado in ('proximamente', 'disponible', 'reservada')
    or p.estado_desde > now() - make_interval(days =>
         (select dias_visible_cerrada from inmobiliarias where id = p.inmobiliaria_id)))
$$;

-- Valor UF vigente: el del día o, si falta, el último conocido (RF-012)
create function uf_vigente() returns table (fecha date, valor numeric)
language sql stable set search_path = public as $$
  select fecha, valor from valores_uf where fecha <= current_date order by fecha desc limit 1
$$;

-- propiedades: estado_desde, actualizado_en, publicada_en y coherencia de la portada
create function trg_propiedades_antes() returns trigger
language plpgsql set search_path = public as $$
begin
  if tg_op = 'UPDATE' then
    new.actualizado_en := now();
    if new.estado is distinct from old.estado then
      new.estado_desde := now();
    end if;
    if new.inmobiliaria_id <> old.inmobiliaria_id then
      raise exception 'No se puede cambiar la inmobiliaria de una propiedad';
    end if;
  end if;
  if new.publicada and (tg_op = 'INSERT' or not old.publicada) then
    new.publicada_en := now();
  end if;
  if new.portada_medio_id is not null and (tg_op = 'INSERT'
      or new.portada_medio_id is distinct from old.portada_medio_id) then
    perform 1 from medios where id = new.portada_medio_id and propiedad_id = new.id;
    if not found then
      raise exception 'La portada debe ser un medio de la misma propiedad';
    end if;
  end if;
  return new;
end $$;
create trigger trg_propiedades_antes before insert or update on propiedades
  for each row execute function trg_propiedades_antes();

-- Cada cambio de estado queda como evento (RF-032, ADR-004). security definer: nadie más inserta.
create function trg_estado_evento() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' or new.estado is distinct from old.estado then
    insert into eventos_estado (inmobiliaria_id, propiedad_id, estado_anterior, estado_nuevo, usuario_id, creado_en)
    values (new.inmobiliaria_id, new.id,
            case when tg_op = 'UPDATE' then old.estado end,
            new.estado, auth.uid(), new.estado_desde);
  end if;
  return null;
end $$;
create trigger trg_estado_evento after insert or update of estado on propiedades
  for each row execute function trg_estado_evento();

-- Las filas hijas pertenecen a la misma inmobiliaria que su propiedad (evita filas cruzadas)
create function trg_inmobiliaria_coherente() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.propiedad_id is null then
    return new;
  end if;
  perform 1 from propiedades where id = new.propiedad_id and inmobiliaria_id = new.inmobiliaria_id;
  if not found then
    raise exception 'inmobiliaria_id no coincide con el de la propiedad';
  end if;
  if tg_table_name = 'medios' then   -- anidado: solo `medios` tiene ambiente_id
    if new.ambiente_id is not null then
      perform 1 from ambientes where id = new.ambiente_id and propiedad_id = new.propiedad_id;
      if not found then
        raise exception 'El ambiente no pertenece a la propiedad del medio';
      end if;
    end if;
  end if;
  return new;
end $$;

create trigger trg_inmobiliaria_coherente before insert or update on propiedades_privado
  for each row execute function trg_inmobiliaria_coherente();
create trigger trg_inmobiliaria_coherente before insert or update on ambientes
  for each row execute function trg_inmobiliaria_coherente();
create trigger trg_inmobiliaria_coherente before insert or update on medios
  for each row execute function trg_inmobiliaria_coherente();
create trigger trg_inmobiliaria_coherente before insert or update on consultas
  for each row execute function trg_inmobiliaria_coherente();
create trigger trg_inmobiliaria_coherente before insert or update on eventos_estado
  for each row execute function trg_inmobiliaria_coherente();
create trigger trg_inmobiliaria_coherente before insert or update on eventos_contacto
  for each row execute function trg_inmobiliaria_coherente();
