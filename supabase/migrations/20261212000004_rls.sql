-- T-006 · Migración 4: RLS en todas las tablas y en el bucket `medios` (RF-001, RNF-03, constitución IV)

alter table inmobiliarias       enable row level security;
alter table miembros            enable row level security;
alter table comunas             enable row level security;
alter table sectores            enable row level security;
alter table valores_uf          enable row level security;
alter table propiedades         enable row level security;
alter table propiedades_privado enable row level security;
alter table ambientes           enable row level security;
alter table medios              enable row level security;
alter table eventos_estado      enable row level security;
alter table consultas           enable row level security;
alter table eventos_contacto    enable row level security;
alter table limites_frecuencia  enable row level security;

-- Defensa en profundidad: anon nunca toca tablas privadas ni de solo-RPC.
revoke all on propiedades_privado, consultas, eventos_contacto, eventos_estado, limites_frecuencia, miembros from anon;
revoke all on limites_frecuencia from authenticated;

-- inmobiliarias: el público usa v_inmobiliaria_publica (migración 5). El miembro lee y edita la propia,
-- solo las columnas de HU-16.
create policy miembro_lee on inmobiliarias for select to authenticated using (es_miembro(id));
create policy miembro_edita on inmobiliarias for update to authenticated
  using (es_miembro(id)) with check (es_miembro(id));
revoke insert, update, delete on inmobiliarias from anon, authenticated;
grant update (nombre, logo_path, whatsapp, email_contacto, color_primario, dias_visible_cerrada)
  on inmobiliarias to authenticated;

-- miembros: cada usuario ve sus membresías; altas solo con service_role.
create policy lee_propias on miembros for select to authenticated using (user_id = auth.uid());
revoke insert, update, delete on miembros from authenticated;

-- Catálogos de referencia: lectura para todos, escritura solo service_role.
create policy lectura on comunas    for select to anon, authenticated using (true);
create policy lectura on sectores   for select to anon, authenticated using (true);
create policy lectura on valores_uf for select to anon, authenticated using (true);
revoke insert, update, delete on comunas, sectores, valores_uf from anon, authenticated;

-- propiedades
create policy lectura_publica on propiedades for select to anon, authenticated
  using (es_visible(propiedades.*));
create policy miembro_gestiona on propiedades for all to authenticated
  using (es_miembro(inmobiliaria_id)) with check (es_miembro(inmobiliaria_id));
revoke insert, update, delete on propiedades from anon;

-- propiedades_privado (ADR-005): solo miembros
create policy miembro_gestiona on propiedades_privado for all to authenticated
  using (es_miembro(inmobiliaria_id)) with check (es_miembro(inmobiliaria_id));

-- ambientes y medios: públicos si la propiedad es visible
create policy lectura_publica on ambientes for select to anon, authenticated
  using (exists (select 1 from propiedades p where p.id = propiedad_id and es_visible(p)));
create policy miembro_gestiona on ambientes for all to authenticated
  using (es_miembro(inmobiliaria_id)) with check (es_miembro(inmobiliaria_id));
create policy lectura_publica on medios for select to anon, authenticated
  using (exists (select 1 from propiedades p where p.id = propiedad_id and es_visible(p)));
create policy miembro_gestiona on medios for all to authenticated
  using (es_miembro(inmobiliaria_id)) with check (es_miembro(inmobiliaria_id));
revoke insert, update, delete on ambientes, medios from anon;

-- eventos_estado: solo lectura de miembros (INSERT solo por trigger)
create policy miembro_lee on eventos_estado for select to authenticated using (es_miembro(inmobiliaria_id));
revoke insert, update, delete on eventos_estado from authenticated;

-- consultas: entran solo por RPC; el miembro lee, marca atendida y elimina (HU-14)
create policy miembro_lee on consultas for select to authenticated using (es_miembro(inmobiliaria_id));
create policy miembro_atiende on consultas for update to authenticated
  using (es_miembro(inmobiliaria_id)) with check (es_miembro(inmobiliaria_id));
create policy miembro_elimina on consultas for delete to authenticated using (es_miembro(inmobiliaria_id));
revoke insert, update on consultas from authenticated;
grant update (atendida, atendida_por, atendida_en) on consultas to authenticated;

-- eventos_contacto: entran solo por RPC
create policy miembro_lee on eventos_contacto for select to authenticated using (es_miembro(inmobiliaria_id));
revoke insert, update, delete on eventos_contacto from authenticated;

-- Storage: bucket público de lectura; escritura solo para miembros de la inmobiliaria de la carpeta
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('medios', 'medios', true, 10485760, array['image/webp', 'image/jpeg', 'image/png']);

create policy medios_miembro_lee on storage.objects for select to authenticated
  using (bucket_id = 'medios' and (storage.foldername(name))[1] in
         (select inmobiliaria_id::text from public.miembros where user_id = auth.uid()));
create policy medios_miembro_sube on storage.objects for insert to authenticated
  with check (bucket_id = 'medios' and (storage.foldername(name))[1] in
         (select inmobiliaria_id::text from public.miembros where user_id = auth.uid()));
create policy medios_miembro_modifica on storage.objects for update to authenticated
  using (bucket_id = 'medios' and (storage.foldername(name))[1] in
         (select inmobiliaria_id::text from public.miembros where user_id = auth.uid()));
create policy medios_miembro_borra on storage.objects for delete to authenticated
  using (bucket_id = 'medios' and (storage.foldername(name))[1] in
         (select inmobiliaria_id::text from public.miembros where user_id = auth.uid()));
