-- RF-012 / RNF-06: el valor UF "del día" es el del día en Chile, no en UTC (la base corre en UTC:
-- entre las 21:00 y las 24:00 de Chile, current_date ya es mañana y tomaba un valor futuro).
create or replace function uf_vigente() returns table (fecha date, valor numeric)
language sql stable set search_path = public as $$
  select fecha, valor from valores_uf
  where fecha <= (now() at time zone 'America/Santiago')::date
  order by fecha desc limit 1
$$;
