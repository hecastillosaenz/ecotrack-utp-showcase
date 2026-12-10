# EcoTrack UTP — Contexto del proyecto

> Léelo antes que cualquier otro archivo. Dice qué es cada documento, cuál manda y dónde buscar cuando una decisión no está clara.
> Estado: 2 de diciembre de 2026 · Historias v0.4 · Arquitectura v0.4 (Railway) · UI/UX v2.

## 1. Qué es (30 segundos)

- **EcoTrack UTP**: app web instalable (PWA) para reportar, gestionar y analizar incidencias ambientales del Campus Central de la UTP: fugas, residuos, humedad, áreas verdes y sanitarios. ODS 6, 11 y 12 (15 complementario).
- **Contexto**: proyecto semestral de Ingeniería Ambiental. Es una **demostración de un día**; después no se usa. No hay usuarios reales.
- **Equipo**: 4 integrantes, **un solo desarrollador** (Helio Castillo). El resto hace catálogo de edificios, fotos y entregables académicos.
- **Infraestructura**: todo en **Railway** (plan Hobby ya contratado): app Next.js, Postgres y bucket. Supabase y Vercel salieron del stack el 2 de diciembre.
- **Presupuesto de IA**: hasta US$ 5 (OpenAI, prepago, sin recarga automática).

## 2. Documentos y cuál manda

| Archivo | Qué es | Úsalo para |
|---|---|---|
| `CLAUDE.md` | Reglas de trabajo del agente | Cómo trabajar en cada sesión |
| `docs/CONTEXTO.md` | Este índice | Orientarte y resolver dudas |
| `docs/ARQUITECTURA.md` | Stack, carpetas, modelo de datos, flujos, permisos, Railway | Cómo se construye |
| `docs/HISTORIAS.md` | 110 historias atómicas con criterios Dado/Cuando/Entonces | **Qué** se construye; es la especificación |
| `docs/historias.csv` | Tabla plana de las historias | Filtrar, contar, importar a un tablero |
| `docs/UI-UX.md` | Tokens, componentes, pantallas y textos | Cómo se ve y qué dice cada pantalla |
| `docs/plan-historia.md` | Plantilla del plan por historia | Antes de programar cada historia |

**Si dos documentos se contradicen:** HISTORIAS (criterios) > ARQUITECTURA > UI-UX > CONTEXTO. No elijas en silencio: señala la contradicción y propón la corrección.

Los documentos largos anteriores (Documento de Proyecto v0.4, Backlog técnico v0.3) **todavía mencionan Supabase y Vercel**. Para construir, mandan los archivos de este paquete.

## 3. ¿Dónde busco…?

| Pregunta | Dónde |
|---|---|
| Qué hace una historia y cuándo está terminada | HISTORIAS.md → la tarjeta de la historia |
| Qué orden seguir | Campo "Depende de:" de cada historia; ARQUITECTURA §5 para los flujos |
| Dónde va un archivo | ARQUITECTURA §3 |
| Qué tablas y columnas existen | ARQUITECTURA §4 y HU-100 a HU-103 |
| Quién puede hacer qué | ARQUITECTURA §6 (matriz) y HU-06, HU-07 |
| Cómo se calcula la prioridad | ARQUITECTURA §5.4; HU-59 a HU-65 |
| Cómo funciona la IA | ARQUITECTURA §5.2; HU-27 a HU-36 |
| Colores, tipografía, componentes | UI-UX §2 y §3 |
| Qué dice cada pantalla y cada error | UI-UX §4 y §5 |
| Cómo desplegar | ARQUITECTURA §8 |

## 4. Decisiones vigentes (no reabrir sin motivo)

1. **Railway para todo**: servicio Next.js, Postgres y bucket privado. Sin Supabase, Vercel, FastAPI ni colas.
2. **Autenticación**: Auth.js con correo y contraseña; sesión JWT con `role`. Sin registro desde la interfaz: cuentas por script.
3. **Permisos en el servidor**: `requireUser(...roles)` en toda acción y ruta. Sin RLS.
4. **Ciencia de datos fuera**: sin generador estadístico, benchmark, pronóstico ni comparación antes/después.
5. **Datos de ejemplo**: unas 30 incidencias escritas a mano con `is_synthetic = true` y rótulo permanente. Ninguna cifra se presenta como resultado medido.
6. **IA**: ruta `POST /api/ai/classify`, asíncrona, con respaldo manual e interruptor `ai_enabled`. Candidato gpt-6-luna. La IA **sugiere**, la persona decide; nunca cierra ni descarta.
7. **Verificación de la IA = prueba de humo** con 5 o más fotos (pasa / no pasa). Sin métricas estadísticas.
8. **Prioridad**: matriz fija impacto × urgencia; `suggested_priority` separada de `confirmed_priority`; riesgo → P1.
9. **Método SDD**: especificar → planificar → implementar → verificar → cerrar.
10. **Código simple**: sin capas de repositorio o servicio, sin dependencias fuera de ARQUITECTURA §2.

## 5. Convenciones y números

- **IDs**: HU-01 … HU-118, sin renumerar. **Retiradas**: HU-39, 40, 62, 77–80, 90.
- **Backlog**: 110 historias · Must 89 (188 SP) · Should 15 (25 SP) · Could 6 (12 SP) · total 225 SP. Hipótesis: 0,5 h por SP.
- **Épicas**: E1 Acceso y roles · E2 Reporte · E3 IA · E4 Gestión operativa · E5 Prioridad y duplicados · E6 Analítica · E7 Datos y demo · E8 Plataforma y calidad.
- **Roles**: `student`, `maintenance`, `authority` (y `admin`, solo scripts).
- **Pantallas**: A0 · C1–C6 · M1–M3 · A1 · A3 · A4 (A4 y C1 opcionales).
- **Código de incidencia**: `ECO-0001`.
- **Orden de recorte si falta tiempo**: L1 (geolocalización, mapa, CSV, PWA, eventos de producto, duplicados, reabrir) → L2 (accesibilidad avanzada, foto no concluyente, fotos reales, panel ODS) → L3 (dashboard sin filtros HU-75, sin tendencia HU-72, gasto sin alerta HU-36).

## 6. Hechos, hipótesis y pendientes

**Verificado:**
- Railway (2 dic 2026): plan Hobby de US$ 5/mes con US$ 5 de uso incluido; buckets privados compatibles con S3. El desarrollador ya tiene Hobby.

**Sin verificar:**
- Acceso y precio reales de gpt-6-luna en la cuenta.
- CORS del bucket para subir desde el celular.

**Hipótesis (no hechos):**
- 0,5 h por SP.
- Que SDD reduzca el retrabajo.
- Que el proceso actual en la UTP sea informal y lento (no validado con el personal).
- Los plazos P1–P4.
- El objetivo de 30 s por reporte.

**Lo que la demo no puede afirmar:** ninguna mejora ambiental medida. Solo muestra cómo se medirían la actividad y el resultado operativo.

**Pendientes, en orden de dependencia:**
1. El avance está en `docs/verificacion.md`.
2. Banco de 5 o más fotos reales con etiqueta y origen (equipo).
3. Confirmar acceso y precio de gpt-6-luna.
4. Catálogo definitivo de edificios y aulas (CSV). Hoy: edificios y pisos reales de la UTP con espacios genéricos (`data/campus_locations.utp.csv`).
5. Fecha exacta de la presentación.

## 7. Si algo no está claro

1. Busca en la historia; luego en ARQUITECTURA; luego en UI-UX.
2. Si hay contradicción, **no elijas en silencio**: señálala, propone la corrección a la especificación y espera confirmación.
3. Si la duda cambia alcance, costo o plazo, es una decisión del desarrollador: plantéala con alternativas y su costo en horas y riesgo.
