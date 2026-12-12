# Constitución del proyecto

Principios que rigen todas las especificaciones, planes y código. Un plan que rompa un principio
no se aprueba; si un principio estorba de verdad, se enmienda aquí primero (con fecha y motivo).

Versión 1.0 · 12 dic 2026

---

## I. Especificación antes que código
Nada se programa sin una spec aprobada, un plan y una tarea que lo pidan. Ver `README.md`.

## II. Multi-inmobiliaria desde el día 1
Toda tabla de datos de negocio lleva `inmobiliaria_id` (NOT NULL, con índice) aunque la v1 tenga
una sola inmobiliaria. Ninguna consulta asume que existe una sola. La dimensión 2 se **activa**, no se reescribe.

## III. Una sola fuente de verdad del estado
El estado de cada propiedad vive solo en la base de datos. La web, el feed de Meta y el bot de
WhatsApp **leen** ese estado; nunca guardan una copia propia que pueda divergir. Cada cambio de
estado queda registrado como evento.

## IV. La seguridad vive en la base de datos
Los permisos se imponen con Row Level Security (RLS) de Postgres, no solo en la interfaz.
Toda tabla tiene RLS activado. La clave `service_role` nunca llega al navegador.
Cada política RLS tiene al menos una prueba que demuestre que un usuario ajeno **no** accede.

## V. Privacidad por diseño (Ley 19.628 y Ley 21.719)
- Se guarda el mínimo de datos personales necesario y se dice para qué.
- La dirección exacta y las coordenadas exactas de una propiedad nunca son públicas.
- Los formularios piden consentimiento explícito y enlazan a la política de privacidad.
- Debe ser posible borrar los datos de una persona que lo pida.

## VI. Solo contenido con permiso
No se copian avisos, fotos ni textos de otros portales (scraping). Todo aviso entra por quien
tiene derecho a publicarlo.

## VII. Móvil primero y liviano
La mayoría de los clientes llega desde el celular, por WhatsApp o redes. Cada pantalla se diseña
primero para móvil. Presupuesto: LCP < 2,5 s en 4G, Lighthouse móvil ≥ 85 en rendimiento,
≥ 95 en accesibilidad y SEO.

## VIII. Simplicidad y servicios gestionados
Una sola aplicación Next.js sobre Supabase. Sin microservicios, sin servidores propios.
Cada dependencia nueva se justifica en el plan. Se prefiere lo gratuito y estándar
(OpenStreetMap, Pannellum) mientras alcance.

## IX. Se prueba lo crítico
Obligatorio: pruebas de RLS, de las transiciones de estado y de los flujos de punta a punta
del cliente (buscar → ver ficha → contactar) y del administrador (crear → publicar → cambiar estado).

## X. Idioma
- Producto y documentación: español de Chile.
- Dominio en español en todas las capas: tablas, columnas, tipos y funciones del negocio
  (`propiedades`, `estado`, `inmobiliaria_id`). Código técnico genérico puede ir en inglés.
- Base de datos en `snake_case`; TypeScript en `camelCase` para variables y `PascalCase` para tipos.

## XI. El software es el negocio
Somos dueños del software y lo licenciamos; no operamos corretaje. Las decisiones técnicas deben
permitir que varios clientes (inmobiliarias, operador del portal, marca blanca) usen la misma base
de código.

---

### Historial de enmiendas
| Fecha | Versión | Cambio |
|-------|---------|--------|
| 2026-12-12 | 1.0 | Versión inicial |
