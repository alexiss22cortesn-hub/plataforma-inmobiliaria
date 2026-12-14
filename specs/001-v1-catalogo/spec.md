# Spec 001 · v1: catálogo público, ficha, recorrido y panel

- Estado: **Aprobada para tareas** (aclaraciones resueltas el 2026-12-12)
- Fecha: 2026-12-12
- Origen: documento "Plataforma inmobiliaria v1, v1.5 y marketplace", sección Dimensión 1
- Este documento describe **qué** y **por qué**. El **cómo** está en `plan.md`.

---

## 1. Objetivo
Que el cliente conozca una casa y sepa si le sirve **sin tener que preguntar por WhatsApp**, y que el
administrador mantenga el catálogo al día desde un solo lugar.

### Contexto: todavía no hay inmobiliaria piloto
La v1 se construye **antes** de tener cliente: su primer uso es como **demostración** para conseguir
la inmobiliaria piloto. Por eso debe poder mostrarse completa con datos de ejemplo (HU-17) y
pasar a datos reales de una inmobiliaria sin cambios de código.

### Métricas de éxito
- M0. Demo completa y presentable: al menos 8 propiedades de ejemplo (arriendo y venta, casas y departamentos, Curicó y alrededores) con recorrido.

Las siguientes se miden cuando exista la inmobiliaria piloto:
- M1. Baja de al menos 50% en preguntas repetidas por WhatsApp (precio, gastos comunes, mascotas, disponibilidad), según el encargado.
- M2. El administrador publica una casa nueva completa (ficha + fotos + recorrido) en menos de 30 minutos, sin contar la captura.
- M3. Ninguna casa arrendada aparece como disponible en el catálogo.
- M4. Al menos 30% de las visitas a una ficha abren el recorrido.

## 2. Alcance

**Dentro de la v1**
- Catálogo público con filtros
- Ficha estandarizada de cada propiedad con recorrido
- Contacto por WhatsApp (mensaje prellenado) y por formulario
- Panel del administrador: propiedades, fotos, recorrido, estado y consultas
- Instalable como PWA, indexable por Google

**Fuera de la v1** (va en otras specs)
- Sincronización con catálogo de Meta y bot de WhatsApp Business → spec 002 (v1.5)
- Lista de interesados con aviso automático → spec 002
- Cuentas de clientes, favoritos, alertas → spec 003 (v2)
- Particulares, operador, superadministrador, cobros → spec 003
- Agenda de visitas en línea, gestión del arriendo (contratos, pagos) → v3 o nunca

## 3. Actores
| Actor | Descripción |
|-------|-------------|
| **Cliente** | Persona que busca casa. Sin cuenta. Llega casi siempre desde el celular, por un link de WhatsApp, Instagram, Facebook o Google. |
| **Administrador** | Encargado de la inmobiliaria. Entra al panel con correo y contraseña. Puede haber más de uno por inmobiliaria. |

## 4. Historias de usuario y criterios de aceptación
Prioridad MoSCoW: **D** = Debe (sin esto no hay v1), **De** = Debería, **P** = Podría.

### Cliente

**HU-01 · Ver el catálogo** (D)
Como cliente quiero ver las casas disponibles en una lista con foto, precio y lo esencial, para descartar rápido las que no me sirven.
- CA-01.1 Cada tarjeta muestra: foto de portada, operación (Arriendo/Venta), tipo, comuna/sector, precio en UF y en pesos (sección 6.1), gastos comunes, dormitorios, baños, estacionamiento y etiqueta de estado.
- CA-01.2 Solo aparecen propiedades publicadas y visibles según las reglas de estado (RF-030).
- CA-01.3 Orden por defecto: Disponible primero, luego Próximamente, luego Reservada, y dentro de cada grupo la más reciente primero.
- CA-01.4 Si no hay resultados se muestra un mensaje y un botón para limpiar filtros y otro para escribir por WhatsApp.

**HU-02 · Filtrar** (D)
Como cliente quiero filtrar por lo que me importa para ver solo lo que me sirve.
- CA-02.1 Filtros: operación (arriendo o venta; es lo primero que se elige), comuna o sector, rango de precio, tipo (casa/departamento), dormitorios mínimos, baños mínimos, con estacionamiento, acepta mascotas.
- CA-02.2 Los filtros se reflejan en la URL: un link filtrado compartido por WhatsApp abre el mismo resultado.
- CA-02.3 El filtro de precio se puede usar en pesos o en UF y compara bien aunque cada propiedad esté publicada en una moneda distinta (sección 6.1).
- CA-02.4 En móvil los filtros se abren en un panel y muestran cuántos resultados hay antes de aplicar.

**HU-03 · Ver la ficha completa** (D)
Como cliente quiero ver todos los datos de la casa en una página, para no tener que preguntarlos.
- CA-03.1 La ficha muestra todos los campos de la sección 6 que tengan valor; los vacíos no se muestran (no aparece "—").
- CA-03.2 La ubicación se muestra como zona aproximada en un mapa (círculo), nunca como dirección exacta.
- CA-03.3 Cada ficha tiene una URL propia, legible y estable (incluye el código), con título y foto para previsualización al compartir por WhatsApp/redes.
- CA-03.4 Si la propiedad está Reservada, Arrendada o Vendida, se indica claramente arriba de todo.
- CA-03.5 Una ficha que ya no es visible en el catálogo responde con un mensaje "Esta propiedad ya no está disponible" y sugiere propiedades parecidas (misma comuna y tipo), en lugar de un error.

**HU-04 · Recorrer la casa** (D)
Como cliente quiero recorrer la casa pieza por pieza para imaginarme viviendo ahí.
- CA-04.1 Si la propiedad tiene plano: se ve el plano con un punto por ambiente; al tocar un punto se abren las fotos de ese ambiente.
- CA-04.2 Si no tiene plano: se ve la lista de ambientes en el orden estándar (acceso, living, comedor, cocina, dormitorios, baños, patio, otros).
- CA-04.3 Dentro de un ambiente se puede pasar al siguiente y al anterior sin volver al plano.
- CA-04.4 Las fotos se ven a pantalla completa, con gesto de deslizar en móvil.
- CA-04.5 Si hay video, se puede ver desde la ficha.
- CA-04.6 (De) Si un ambiente tiene panorámica 360, se puede girar con el dedo o el mouse.

**HU-05 · Contactar por WhatsApp** (D)
Como cliente quiero escribir por WhatsApp con un toque para preguntar por esta casa en particular.
- CA-05.1 El botón abre WhatsApp con el número de la inmobiliaria y el mensaje "Hola, me interesa la propiedad código {codigo}: {url de la ficha}".
- CA-05.2 El botón está visible siempre en móvil (fijo abajo) en la ficha.
- CA-05.3 (De) Se cuenta cada toque al botón por propiedad, sin guardar datos de la persona.

**HU-06 · Dejar una consulta** (D)
Como cliente quiero dejar mis datos y una pregunta si no quiero usar WhatsApp.
- CA-06.1 Campos: nombre (obligatorio), teléfono o correo (al menos uno), mensaje (opcional), casilla de consentimiento (obligatoria) con link a la política de privacidad.
- CA-06.2 Al enviar, el cliente ve una confirmación; la consulta queda guardada asociada a la propiedad.
- CA-06.3 El formulario resiste envíos automáticos (spam) sin pedir captcha visible en el caso normal.
- CA-06.4 (De) El administrador recibe un aviso por correo de cada consulta nueva (ver A-09).

**HU-07 · Instalar y compartir** (De)
- CA-07.1 El sitio se puede agregar a la pantalla de inicio del celular con el logo de la inmobiliaria.
- CA-07.2 Si se pierde la conexión, se ve una página amable de "sin conexión" en vez de un error del navegador.

### Administrador

**HU-10 · Entrar al panel** (D)
- CA-10.1 Ingreso con correo y contraseña; recuperar contraseña por correo.
- CA-10.2 No existe registro público: los administradores los da de alta el equipo (nosotros).
- CA-10.3 Un administrador solo ve y modifica datos de su inmobiliaria.

**HU-11 · Crear y editar una propiedad** (D)
- CA-11.1 Formulario con todos los campos de la sección 6, agrupados (Precio, Características, Requisitos, Ubicación, Descripción).
- CA-11.2 Al crear, la propiedad queda como **borrador** (no publicada) y recibe su código automáticamente.
- CA-11.3 No se puede publicar si faltan los campos mínimos: tipo, operación, precio, moneda, comuna, dormitorios, baños, ubicación y al menos 3 fotos.
- CA-11.4 Se puede despublicar sin perder datos.
- CA-11.5 Los cambios se ven en el catálogo público en menos de 1 minuto (RF-031).
- CA-11.6 El formulario es usable desde el celular.
- CA-11.7 Una propiedad publicada no puede quedar con menos de 3 fotos: se impide borrar la foto y se avisa por qué (hay que despublicarla o subir otra antes).

**HU-12 · Subir fotos y armar el recorrido** (D)
- CA-12.1 Subir varias fotos a la vez desde el celular o el computador; se ve el avance.
- CA-12.2 Asignar cada foto a un ambiente, ordenar fotos dentro del ambiente y elegir la foto de portada.
- CA-12.3 Crear los ambientes de la casa; el sistema propone los ambientes estándar según dormitorios y baños (ej. 3D2B → Acceso, Living, Comedor, Cocina, Dormitorio 1-3, Baño 1-2, Patio).
- CA-12.4 Subir una imagen de plano (opcional) y ubicar cada ambiente con un toque sobre el plano.
- CA-12.5 Agregar el video del recorrido (ver A-05).
- CA-12.6 (De) Subir una panorámica 360 a un ambiente.
- CA-12.7 Ver una vista previa del recorrido tal como lo verá el cliente antes de publicar.
- CA-12.8 Las fotos grandes del celular se aceptan sin que el administrador tenga que achicarlas.

**HU-13 · Cambiar el estado** (D)
- CA-13.1 Desde la lista de propiedades se cambia el estado con un máximo de 2 toques.
- CA-13.2 Estados posibles según operación: arriendo → Próximamente, Disponible, Reservada, Arrendada; venta → Próximamente, Disponible, Reservada, Vendida.
- CA-13.3 Cada cambio queda en el historial con fecha, hora y quién lo hizo; el historial se ve en la propiedad.
- CA-13.4 Al pasar a Disponible se puede actualizar "disponible desde".

**HU-14 · Gestionar consultas** (D)
- CA-14.1 Lista de consultas, las no atendidas primero, con propiedad, fecha, nombre y contacto.
- CA-14.2 Desde una consulta se abre WhatsApp con el teléfono del cliente o se copia el correo.
- CA-14.3 Marcar como atendida (y deshacer). Se registra quién y cuándo.
- CA-14.4 El panel muestra el número de consultas sin atender.
- CA-14.5 Se puede eliminar una consulta (derecho de supresión del cliente).
- CA-14.6 Las consultas atendidas se eliminan automáticamente 12 meses después de atendidas (plazo de conservación, RNF-04).

**HU-15 · Ver la lista de propiedades** (D)
- CA-15.1 Lista con portada, código, título corto, estado, publicada sí/no, consultas sin atender.
- CA-15.2 Buscar por código o texto y filtrar por estado.

**HU-16 · Datos de la inmobiliaria** (De)
- CA-16.1 Editar nombre, logo, número de WhatsApp, correo de contacto y días que una propiedad cerrada sigue visible.

### Demostración

**HU-17 · Sitio de demostración** (D)
Como equipo queremos mostrar la plataforma completa a una inmobiliaria interesada, para conseguir el piloto.
- CA-17.1 Existe una inmobiliaria de demostración con al menos 8 propiedades ficticias de Curicó y alrededores (arriendo y venta, casas y departamentos, distintos estados), con fotos y recorrido.
- CA-17.2 El sitio de demo muestra un aviso visible "Sitio de demostración: propiedades ficticias".
- CA-17.3 Las direcciones y teléfonos de la demo son inventados; las fotos son propias o con licencia libre (constitución VI).
- CA-17.4 Hay un usuario administrador de demo para mostrar el panel; los datos de la demo se pueden restaurar a su estado inicial con un comando.
- CA-17.5 Dar de alta una inmobiliaria real no requiere cambiar código: es crear la inmobiliaria, su dominio y su administrador.

## 5. Requisitos funcionales
| ID | Requisito | HU |
|----|-----------|----|
| RF-001 | Todo dato de negocio pertenece a una inmobiliaria; ningún usuario ve datos de otra | HU-10 |
| RF-002 | Código de propiedad numérico, automático, único y que nunca cambia | HU-11 |
| RF-010 | Catálogo con filtros de HU-02, paginado de a 24 | HU-01, 02 |
| RF-011 | Filtros representados en la URL | HU-02 |
| RF-012 | Precio mostrado siempre en UF y en pesos, con el valor UF del día; filtro de precio en cualquiera de las dos | HU-01, 02, 03 |
| RF-070 | Inmobiliaria de demostración con datos ficticios restaurables | HU-17 |
| RF-020 | Ficha con campos de la sección 6 y metadatos para compartir | HU-03 |
| RF-021 | Ubicación pública aproximada (zona de ~300 m), dirección exacta solo en el panel | HU-03 |
| RF-022 | Recorrido por ambientes con plano opcional, fotos, video y panorámica | HU-04, 12 |
| RF-030 | Visibilidad pública: publicada y (Próximamente, Disponible, Reservada) o (Arrendada/Vendida hace menos de N días) | HU-01, 13 |
| RF-031 | Cambios del panel reflejados en lo público en < 1 minuto | HU-11, 13 |
| RF-032 | Historial de cambios de estado | HU-13 |
| RF-040 | Enlace de WhatsApp prellenado por propiedad | HU-05 |
| RF-041 | Formulario de consulta con consentimiento y antispam | HU-06 |
| RF-042 | Conteo anónimo de contactos por WhatsApp | HU-05 |
| RF-050 | Login de administrador sin registro público | HU-10 |
| RF-051 | Gestión de consultas: atender, deshacer, eliminar | HU-14 |
| RF-060 | PWA instalable con página sin conexión | HU-07 |
| RF-061 | Sitemap y datos estructurados para buscadores | HU-03 |

## 6. Ficha estandarizada de la propiedad
Cada campo responde una pregunta que hoy llega por WhatsApp.

| Grupo | Campo | Tipo | Obligatorio para publicar |
|-------|-------|------|:---:|
| General | Operación | Arriendo / Venta | Sí |
| | Tipo | Casa / Departamento | Sí |
| | Título corto | Texto (máx. 80) | Sí |
| | Descripción | Texto largo | No |
| Precio | Precio | Número | Sí |
| | Moneda | Pesos / UF | Sí |
| | Gastos comunes | Número en pesos | No |
| Características | Metros construidos | Número | No |
| | Metros de terreno | Número | No |
| | Dormitorios | Entero | Sí |
| | Baños | Entero | Sí |
| | Estacionamientos | Entero (0 = no tiene) | No (por defecto 0) |
| | Bodega | Sí / No | No |
| | Patio | Sí / No | No |
| | Amoblado | Sí / No | No |
| | Acepta mascotas | Sí / No / A consultar | No |
| | Disponible desde | Fecha | No |
| Requisitos (arriendo) | Renta mínima | Número en pesos | No |
| | Requiere aval | Sí / No | No |
| | Meses de garantía | Entero | No |
| Ubicación | Comuna | Lista | Sí |
| | Sector | Lista por comuna | No |
| | Dirección exacta | Texto (**privado**) | Sí |
| | Punto en el mapa | Coordenada (**privada**; se publica aproximada) | Sí |
| Estado | Estado | Ver HU-13 | Sí |
| | Publicada | Sí / No | — |

### 6.1 Precio en UF y en pesos
El administrador ingresa el precio en **una** moneda (la que usa el mercado: arriendos suelen ir
en pesos, ventas en UF). El sistema muestra **siempre las dos**:

| Ingresado en | Se muestra | Ejemplo |
|--------------|-----------|---------|
| UF | Precio en UF y referencia en pesos | **UF 3.200** · ≈ $ 126.400.000 |
| Pesos | Precio en pesos y referencia en UF | **$ 450.000** · ≈ UF 11,4 |

- La moneda ingresada es la oficial y va destacada; la otra es referencia y lleva "≈".
- La conversión usa el valor UF del día. La ficha indica "Valor UF al dd-mm-aaaa: $ 39.500,12".
- Si no se pudo obtener el valor del día, se usa el último conocido y se indica su fecha.
- Pesos se redondean a miles en la referencia; UF a un decimal (dos si es menor a 10).

## 7. Requisitos no funcionales
| ID | Requisito |
|----|-----------|
| RNF-01 | Rendimiento móvil: LCP < 2,5 s en 4G; Lighthouse móvil ≥ 85 rendimiento, ≥ 95 accesibilidad y SEO (constitución VII) |
| RNF-02 | Accesibilidad WCAG 2.1 AA en las páginas públicas |
| RNF-03 | Seguridad: permisos en la base (RLS), probados con dos inmobiliarias |
| RNF-04 | Privacidad: consentimiento, mínimo de datos, supresión posible, plazo de conservación definido (CA-14.6); dirección exacta nunca pública |
| RNF-05 | Navegadores: últimas 2 versiones de Chrome, Safari iOS, Samsung Internet, Firefox y Edge |
| RNF-06 | Formato chileno: `$ 450.000`, `UF 18,5`, fechas `dd-mm-aaaa`, zona horaria America/Santiago |
| RNF-07 | Disponibilidad: la de Vercel y Supabase; respaldo diario de la base |
| RNF-08 | Capacidad v1: hasta 200 propiedades y 40 fotos por propiedad por inmobiliaria sin cambios de diseño |

## 8. Casos borde
- Propiedad publicada sin plano → recorrido en lista (CA-04.2).
- Ambiente sin fotos → no se muestra al cliente.
- Dos administradores cambian el estado a la vez → gana el último y ambos cambios quedan en el historial.
- Foto que falla al subir → se informa cuál y se puede reintentar sin perder las demás.
- Precio en UF y filtro en pesos (o al revés) → se compara convirtiendo con el valor UF del día (6.1).
- Link a una ficha despublicada o eliminada → CA-03.5.
- Borrar fotos de una propiedad publicada hasta quedar con menos de 3 → se impide (CA-11.7).
- Una propiedad de venta no puede quedar "Arrendada" ni una de arriendo "Vendida".

## 9. Aclaraciones
Todas resueltas el 2026-12-12. Las marcadas **por defecto** se aceptaron con la propuesta original y
se pueden revisar sin bloquear el avance.

| ID | Pregunta | Respuesta | Origen |
|----|----------|-----------|--------|
| A-01 | ¿Inmobiliaria piloto? | **No hay todavía.** La v1 se construye primero como demostración para conseguirla (HU-17). Se diseña para hasta 200 propiedades y 1 a 5 administradores | Usuario |
| A-02 | ¿Arriendo, venta o ambos? | **Ambos** desde la v1, activados por defecto. Filtro de operación en el catálogo | Usuario |
| A-03 | Días visible de una Arrendada/Vendida | 7 días, configurable por inmobiliaria | Por defecto |
| A-04 | ¿Se muestran las Reservadas? | Sí, con etiqueta, después de las Disponibles | Por defecto |
| A-05 | ¿Dónde va el video? | Link de YouTube no listado | Por defecto |
| A-06 | ¿De dónde sale el plano? | Imagen opcional; sin plano, recorrido en lista | Por defecto |
| A-07 | ¿Qué comunas y sectores? | **Curicó y alrededores primero**: Curicó, Teno, Romeral, Molina, Sagrada Familia y Rauco. El resto de la provincia y del Maule se agrega como datos, sin código. Los sectores de cada comuna son una lista cerrada que se carga como datos y se completa con conocimiento local; el sector es opcional mientras tanto | Usuario |
| A-08 | ¿Dominio? | Dominio propio de la inmobiliaria si lo tiene; si no, subdominio nuestro. La demo usa subdominio nuestro | Por defecto |
| A-09 | ¿Correo por consulta nueva? | Sí | Por defecto |
| A-10 | ¿UF o pesos? | **Los dos siempre visibles**: la moneda ingresada como precio oficial y la otra como referencia "≈", con el valor UF del día (sección 6.1) | Usuario |
| A-11 | Nombre de la plataforma | Pendiente; no bloquea. Se usa un nombre provisional configurable | Por defecto |
| A-12 | Responsable de datos personales | La inmobiliaria es responsable y nosotros encargados del tratamiento; en la demo no hay datos reales. Texto final tras asesoría legal, antes del piloto | Por defecto |

## 10. Historial de cambios
| Fecha | Cambio |
|-------|--------|
| 2026-12-12 | Borrador inicial a partir del documento de producto |
| 2026-12-12 | Aclaraciones resueltas: sin piloto (se agrega HU-17 demo), arriendo y venta, Curicó y alrededores, precio en UF y pesos (6.1, RF-012) |
| 2026-12-12 | 6.1: la regla decía "dos decimales si es menor a 100", lo que contradecía el ejemplo "≈ UF 11,4". Se corrige a "menor a 10" para que coincida con el ejemplo (confirmado por el usuario el 2026-12-13) |
| 2026-12-13 | Se agregan CA-11.7 (publicada no queda con menos de 3 fotos: se impide el borrado) y CA-14.6 (consultas atendidas se eliminan a los 12 meses, Ley 21.719). Aprobado por el usuario |
