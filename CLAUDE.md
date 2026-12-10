# CLAUDE.md — Reglas de trabajo en EcoTrack UTP

Lee primero `docs/CONTEXTO.md`. La especificación está en `docs/HISTORIAS.md`.

## Cómo trabajamos (SDD)

1. **Una historia por sesión.** El desarrollador dice cuál (por ejemplo, "HU-19").
2. **Especificar.** Lee la tarjeta completa: flujo, datos y contratos, interfaz, criterios, fuera de alcance y dependencias. Si falta información o contradice otro documento, dilo y propón la corrección **antes** de programar.
3. **Planificar.** Escribe un plan con `docs/plan-historia.md` (archivos, cambios en la base, criterios a verificar, riesgos), sin código. **Espera aprobación.**
4. **Implementar** solo lo que cubre el plan aprobado.
5. **Verificar** cada criterio Dado/Cuando/Entonces y reporta el resultado de cada uno.
6. **Cerrar.** Si el código y la especificación difieren, corrige primero la especificación y deja constancia.

## Reglas de código

- **El menor cambio que cumpla los criterios.** Nada "por si acaso".
- **Sin capas de repositorio, servicio, fábricas ni inyección de dependencias.** Una acción de servidor: valida con Zod → `requireUser(...)` → Drizzle.
- **Lógica pura en `lib/domain/`** (sin base ni red), con pruebas en Vitest.
- **Permisos siempre en el servidor** con `requireUser`. Ocultar un botón no es seguridad.
- **Integridad en la base**: restricciones `check`/`unique`/FK y el trigger de `incident_events`.
- **Componentes de servidor por defecto**; `"use client"` solo donde hay interacción.
- **Sin dependencias nuevas** fuera de `docs/ARQUITECTURA.md` §2 sin aprobación.
- **Nada marcado "Fuera de alcance".**
- **Textos de la interfaz exactamente como en `docs/UI-UX.md` §5.**
- **Datos de ejemplo siempre con `is_synthetic = true`** y rótulo visible.
- **Secretos solo en variables de entorno de servidor**; nunca con `NEXT_PUBLIC_`.
- Nombres de código en inglés; textos de la interfaz en español.
- Funciones cortas. Comentarios solo para el "por qué".

## Antes de decir "terminado"

- [ ] Cada criterio de aceptación verificado y anotado.
- [ ] `npm run lint` y `npm test` pasan.
- [ ] Funciona desplegado en Railway (URL pública), no solo en local.
- [ ] Comunidad usable a 360 px de ancho; mantenimiento y autoridad, en PC (desde 1024 px).
- [ ] Sin claves en el cliente ni en el repositorio.
- [ ] Ninguna deuda oculta: lo pendiente queda escrito.

@AGENTS.md
