# ADR-006 · Avisos solo con permiso (sin scraping)

- Estado: **Aceptada** · 2026-12-12 · Aplica desde v2

## Contexto
Copiar en masa avisos de Portal Inmobiliario, Yapo o Marketplace infringe términos de uso, usa
contenido ajeno y trata datos personales (nombre y teléfono de particulares) sin base legal clara
bajo la Ley 21.719.

## Decisión
Fuentes permitidas: inmobiliarias de la dimensión 1 (automático), particulares que publican ellos
mismos (formulario o bot), "importar mi aviso" confirmado por el dueño, convenios XML/CSV con
corredoras, y captación manual del operador. La copia masiva automática **se descarta**.

## Consecuencias
- El portal arranca con los avisos de las inmobiliarias de la dimensión 1 (por eso la puerta de v2
  exige 3 inmobiliarias activas).
- "Importar mi aviso" requiere revisar los términos de cada portal y asesoría legal antes de construirse.
