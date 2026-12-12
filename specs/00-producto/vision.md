# Visión del producto

## Problema
Hoy los clientes de una inmobiliaria preguntan por WhatsApp cada detalle de cada casa (precio,
gastos comunes, si acepta mascotas, si sigue disponible). El encargado responde lo mismo una y
otra vez, y la publicidad sigue mostrando casas que ya se arrendaron.

A escala regional, quien busca casa en Curicó tiene que revisar más de 30 portales además de
Instagram, Facebook y TikTok, y muchos avisos ya no están vigentes.

## Solución
Una sola plataforma web (PWA) con dos dimensiones que comparten base de datos y código.

| Dimensión | Qué es | Para quién |
|-----------|--------|-----------|
| 1 · Herramienta | Catálogo público con ficha completa y recorrido de cada casa, más un panel para mantenerlo al día | Una inmobiliaria y sus clientes |
| 2 · Portal | Marketplace regional (Curicó y Maule primero) que reúne avisos de inmobiliarias y particulares, solo vigentes | Operador del rubro, anunciantes y visitantes |

## Hoja de ruta (por puertas, no por fechas)

| Fase | Contenido | Puerta para empezar |
|------|-----------|---------------------|
| **v1** | Catálogo con filtros, ficha estandarizada, recorrido por ambientes, panel del administrador, consultas | — (en curso) |
| **v1.5** | Estado sincronizado con catálogo de Meta (Home Listings), bot de WhatsApp Business, lista de interesados | Piloto activo con una inmobiliaria |
| **v2 · Portal** | Varias inmobiliarias, avisos de particulares, panel del operador, verificación de anunciantes | 3 inmobiliarias usando la herramienta y operador con contrato |
| **v3 · Escalar** | Venta a empresa grande (marca blanca), más ciudades del Maule, gestión del arriendo | Métricas del portal piloto |

## Roles

| Rol | Desde | Acceso | Qué hace |
|-----|-------|--------|----------|
| Cliente / visitante | v1 | Sin cuenta | Ver catálogo, filtrar, recorrer la casa, contactar |
| Administrador de inmobiliaria | v1 | Panel con login | Propiedades, fotos, recorrido, estado, consultas |
| Superadministrador (nosotros) | v2 | Panel interno | Alta de operadores e inmobiliarias, planes, soporte |
| Operador del portal | v2 | Panel del portal | Moderar y verificar avisos, vender destacados, captar avisos |
| Particular anunciante | v2 | Cuenta liviana (código por WhatsApp o correo) | Publicar, renovar cada 15 días, marcar arrendado/vendido |

## Arquitectura en una frase
Tres entradas (panel de inmobiliaria, particulares, operador) escriben en **una base única de
propiedades**, y cuatro canales la leen (web de la inmobiliaria, portal regional, catálogo de Meta,
bot de WhatsApp).

## Modelo de negocio
El software es nuestro y se licencia. Caminos: (1) piloto con un tercero del rubro: mensualidad +
porcentaje de lo que cobre; (2) empresa grande: marca blanca + mantención; (3) SaaS para
inmobiliarias: plan mensual según cantidad de propiedades.

## Riesgos principales
1. Depender de un solo operador → contrato y dimensión 1 vendible por separado.
2. Armar el portal copiando avisos → descartado (constitución VI); solo fuentes con permiso.
3. Datos personales → Ley 21.719 vigente desde el 15 oct 2027; el sistema nace cumpliéndola.

## Pendientes de negocio (no bloquean la v1 salvo el último)
- [ ] Definir el tercero, qué aporta y reparto de lo que cobre
- [ ] Confirmar si el catálogo de inmuebles de Meta está habilitado en Chile (bloquea v1.5)
- [ ] Cotizar costo por mensaje de WhatsApp Business en Chile (bloquea v1.5)
- [ ] Asesoría legal: datos personales y contrato con el operador (bloquea v2)
- [ ] Probar el recorrido con celular en 2 o 3 casas reales
- [ ] **Conseguir la inmobiliaria piloto** usando la demo de la v1 (hoy no hay ninguna; la v1 se construye primero como demostración)

## Glosario
- **Propiedad / aviso**: una casa o departamento publicado. En la v1 son lo mismo.
- **Ficha**: página pública de una propiedad con todos sus datos estandarizados.
- **Recorrido**: forma de conocer la casa por dentro: plano con puntos, fotos por ambiente, video, panorámicas.
- **Ambiente / pieza**: living, cocina, dormitorio 1, baño, patio, etc.
- **Estado**: Próximamente, Disponible, Reservada, Arrendada (o Vendida).
- **Consulta**: mensaje que un cliente deja por el formulario; el administrador la marca como atendida.
- **Inmobiliaria (tenant)**: cliente del software; dueña de sus propiedades y consultas.
