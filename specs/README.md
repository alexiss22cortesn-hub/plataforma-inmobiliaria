# Especificaciones del proyecto (SDD)

Este proyecto se desarrolla con **Spec-Driven Development (SDD)**: primero se escribe y aprueba
qué se va a construir y por qué, después cómo, después las tareas, y recién entonces el código.
La especificación es la fuente de verdad; el código la implementa y las pruebas la verifican.

Documento de origen: `Plataforma inmobiliaria v1, v1.5 y marketplace.pdf` (11 dic 2026).

## Estructura

```
specs/
├── README.md                ← este archivo: proceso e índice
├── constitution.md          ← principios que ninguna especificación puede romper
├── 00-producto/
│   ├── vision.md            ← contexto, dimensiones, roles, hoja de ruta, glosario
│   ├── operacion.md         ← entornos, variables, secretos, credenciales, privacidad, checklist de producción
│   └── decisiones/          ← ADR: una decisión de arquitectura por archivo
├── 001-v1-catalogo/         ← v1: catálogo público, ficha, recorrido y panel
│   ├── spec.md              ← QUÉ y POR QUÉ (sin tecnología)
│   ├── plan.md              ← CÓMO (arquitectura, rutas, componentes)
│   ├── data-model.md        ← esquema de base de datos y reglas RLS
│   └── tasks.md             ← tareas ordenadas y verificables
├── 002-v15-disponibilidad/  ← (futuro) feed de Meta y bot de WhatsApp
└── 003-v2-portal/           ← (futuro) marketplace regional
```

## Flujo y puertas

Cada funcionalidad (carpeta `NNN-nombre`) pasa por estas fases. No se avanza sin cumplir la puerta.

| # | Fase | Artefacto | Puerta para avanzar |
|---|------|-----------|---------------------|
| 1 | Especificar | `spec.md` | Historias y criterios de aceptación escritos; sin detalles técnicos |
| 2 | Aclarar | sección *Aclaraciones* de `spec.md` | No queda ningún `[NECESITA ACLARACIÓN]` abierto |
| 3 | Planificar | `plan.md`, `data-model.md` | El plan cumple la constitución (checklist del plan) |
| 4 | Tareas | `tasks.md` | Cada tarea referencia requisitos (`RF-xxx`) y tiene cómo verificarla |
| 5 | Implementar | código + pruebas | Una tarea a la vez; la tarea se cierra con su verificación |
| 6 | Verificar | checklist de aceptación | Todos los criterios de aceptación de `spec.md` pasan |

Reglas:

- **Trazabilidad**: requisito `RF-xxx` → tarea `T-xxx` → prueba. Si algo no está en la spec, no se programa;
  si hace falta, primero se agrega a la spec.
- **Cambios**: si al implementar se descubre que la spec está mal, se corrige la spec (y se anota en su
  historial de cambios) antes de cambiar el código.
- **Decisiones**: toda decisión que afecte a más de una funcionalidad va como ADR en `00-producto/decisiones/`.

## Estado actual

| Funcionalidad | Fase | Estado |
|---------------|------|--------|
| 001 v1 catálogo y panel | 5 Implementar | Fases 1 a 7 y código de la fase 8 hechos. Pendiente: verificaciones manuales (T-044, T-045, T-056, T-062, T-072), fotos reales de la demo (T-080), despliegue (T-084) y verificación final (T-085) |
| 002 v1.5 disponibilidad | — | Solo descrita en `vision.md` |
| 003 v2 portal | — | Solo descrita en `vision.md` |
