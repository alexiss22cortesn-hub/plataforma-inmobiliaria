# ADR-005 · Datos privados en tabla aparte y ubicación aproximada

- Estado: **Aceptada** · 2026-12-12

## Contexto
La ficha pública muestra una ubicación aproximada; la dirección exacta solo se entrega al agendar
visita. RLS de Postgres filtra **filas**, no columnas: si la dirección exacta estuviera en
`propiedades`, cualquier visitante que pueda leer la fila podría pedirla por la API.

## Decisión
- Los datos que no deben ser públicos (dirección exacta, coordenadas exactas, notas internas) van en
  `propiedades_privado`, con RLS solo para miembros de la inmobiliaria.
- `propiedades` guarda `lat_aprox`/`lng_aprox`, calculadas en el servidor al guardar: la coordenada exacta
  desplazada de forma aleatoria pero estable hasta ~300 m. El mapa público muestra un círculo, no un pin.
- Mapa con **Leaflet + OpenStreetMap** (gratuito, sin clave de API).

## Consecuencias
- (+) La protección no depende de que el frontend "se acuerde" de no pedir una columna.
- (−) Guardar una propiedad escribe en dos tablas; se hace en una sola función/transacción.
