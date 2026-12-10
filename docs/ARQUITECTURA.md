# EcoTrack UTP — Arquitectura (v0.4 · Railway)

> Estado: 2 de diciembre de 2026. Demo de un día para el proyecto semestral de Ingeniería Ambiental; después no se usa.
> Regla de oro: **lo más simple que cumpla los criterios de aceptación.** Si una pieza no la exige una historia, no se construye.

## 1. Vista general

```mermaid
flowchart LR
  U[Navegador / celular] -->|HTTPS| W[Servicio web en Railway<br/>Next.js App Router]
  W -->|SQL · Drizzle| DB[(Postgres de Railway)]
  W -->|URL firmadas S3| B[(Bucket privado de Railway)]
  U -->|PUT con URL firmada| B
  W -->|POST /api/ai/classify| AI[OpenAI · gpt-6-luna]
```

Un solo proyecto de Railway con **tres recursos**:

| Recurso | Qué es | Para qué |
|---|---|---|
| `web` | Servicio Node con este repositorio (Next.js) | Páginas, acciones de servidor, ruta de IA, autenticación |
| `Postgres` | Base de datos administrada de Railway | Todos los datos y las vistas de indicadores |
| Bucket | Almacenamiento de objetos privado, compatible con S3 | Fotos de reporte y de cierre |

No hay más servicios: ni colas, ni workers, ni microservicios, ni FastAPI, ni Supabase, ni Vercel.

## 2. Stack

| Capa | Herramienta | Nota |
|---|---|---|
| Framework | Next.js (App Router) + TypeScript estricto | Un monolito: interfaz y servidor en el mismo proyecto |
| Estilos | Tailwind CSS + shadcn/ui | Tokens en `app/globals.css` (ver UI-UX.md) |
| Íconos | lucide-react | Trazo 2 |
| Gráficos | Recharts | Solo en A1 y A3 |
| Base de datos | Postgres de Railway | |
| ORM y migraciones | Drizzle ORM + drizzle-kit | Esquema en `db/schema.ts`; SQL a mano solo para triggers y vistas |
| Validación | Zod | En cada acción de servidor y en la respuesta de la IA |
| Autenticación | Auth.js (v5) con `Credentials` + bcryptjs | Sesión JWT en cookie httpOnly con `id` y `role` |
| Archivos | `@aws-sdk/client-s3` + `@aws-sdk/s3-request-presigner` | Bucket privado, URL firmadas de 5 min |
| IA | SDK oficial de OpenAI | Salida estructurada, validada con Zod |
| Imágenes en el cliente | `canvas` del navegador | Reduce a ≤ 1.600 px y quita EXIF |
| Driver y scripts | `postgres` 3.x, `tsx` | Añadidos al construir |
| Pruebas | Vitest | Solo lógica pura: permisos, transiciones, prioridad, contrato de IA |

Usa la versión estable de cada paquete al crear el proyecto y fíjala en `package-lock.json`. **No se agregan dependencias fuera de esta tabla sin aprobación.**

## 3. Estructura de carpetas

```
ecotrack/
├─ CLAUDE.md                     # reglas del agente
├─ .env.example
├─ proxy.ts                      # sesión + redirección por rol (antes middleware.ts)
├─ app/
│  ├─ (auth)/login/page.tsx      # A0
│  ├─ (student)/
│  │  ├─ inicio/page.tsx         # C1 (opcional, sin historia)
│  │  ├─ reportar/page.tsx       # C2–C3 (un solo flujo cliente)
│  │  ├─ reportar/actions.ts     # requestPhotoUpload, createIncident
│  │  ├─ reportar/enviado/[code]/page.tsx  # C4
│  │  ├─ mis-reportes/page.tsx   # C5
│  │  └─ mis-reportes/[id]/page.tsx        # C6
│  ├─ (maintenance)/mantenimiento/
│  │  ├─ page.tsx                # M1
│  │  ├─ [id]/page.tsx           # M2 + hoja M3
│  │  └─ actions.ts              # changeStatus, assign, resolveIncident, reopenIncident, confirmPriority
│  ├─ (authority)/autoridad/
│  │  ├─ page.tsx                # A1
│  │  ├─ ods/page.tsx            # A3
│  │  └─ mapa/page.tsx           # A4 (opcional)
│  ├─ api/auth/[...nextauth]/route.ts
│  └─ api/ai/classify/route.ts   # única ruta API propia
├─ components/
│  ├─ ui/                        # shadcn/ui generados
│  └─ *.tsx                      # IncidentCard, PriorityBadge, StatusBadge, LocationPicker, PhotoCapture, Timeline…
├─ lib/
│  ├─ auth.ts                    # config de Auth.js + requireUser()
│  ├─ permissions.ts             # can(role, action) — pura
│  ├─ storage.ts                 # getUploadUrl, getViewUrl
│  ├─ ai/                        # prompt.ts, contract.ts (Zod), classify.ts
│  ├─ domain/                    # lógica pura, sin base ni red
│  │  ├─ transitions.ts
│  │  ├─ priority.ts
│  │  ├─ categories.ts           # C1–C7, etiquetas, CATEGORY_ODS
│  │  └─ status-labels.ts        # estado interno → texto para la comunidad
│  └─ queries/                   # lecturas reutilizadas (inbox, mis reportes, KPIs)
├─ db/
│  ├─ index.ts                   # cliente Drizzle (DATABASE_URL)
│  ├─ schema.ts
│  ├─ migrations/                # generadas + SQL de triggers y vistas
│  └─ seed/                      # catálogo, usuarios demo, incidencias de ejemplo
├─ scripts/                      # user-create.ts, demo-reset.ts, import-locations.ts
└─ docs/                         # esta documentación + plan-historia.md + acceptance.md
```

Reglas de la estructura:
- **Sin capas de repositorio ni de servicio.** Una acción de servidor valida, verifica el rol y llama a Drizzle directamente. Si una lectura se repite en dos páginas, se mueve a `lib/queries/`.
- **`lib/domain/` no importa nada de la base ni de la red.** Así se prueba con Vitest sin montar nada.
- **Componentes de servidor por defecto.** `"use client"` solo en lo que tiene estado de interacción (captura de foto, formulario de reporte, pestañas, hoja M3).

## 4. Modelo de datos

```mermaid
erDiagram
  users ||--o{ incidents : reporta
  campus_locations ||--o{ campus_locations : contiene
  campus_locations ||--o{ incidents : ubica
  incidents ||--o{ incident_photos : tiene
  incidents ||--o{ incident_events : registra
  incidents ||--o| maintenance_tasks : asigna
  incidents ||--o{ ai_predictions : clasifica
```

| Tabla | Columnas clave | Notas |
|---|---|---|
| `users` | id, email (único), password_hash, full_name, role | role ∈ student, maintenance, authority, admin |
| `campus_locations` | id, parent_id, level, name, type, lat, lng, sort_order | Árbol edificio → piso → espacio |
| `incidents` | id, code (`ECO-0001`), client_request_id (único), reporter_id, category (C1–C7), category_suggested, category_corrected, description (≤ 280), location_id, status, has_risk, suggested_priority, suggested_priority_reason, confirmed_priority, duplicate_of, is_synthetic, created_at, updated_at, resolved_at | status ∈ received, validated, assigned, in_progress, resolved, reopened, duplicate, cancelled |
| `incident_photos` | id, incident_id, storage_key, kind (report/closure), created_at | La clave apunta al bucket |
| `incident_events` | id, incident_id, actor_id, type, from_status, to_status, note, payload, created_at | **Solo inserción**: un trigger rechaza UPDATE y DELETE |
| `maintenance_tasks` | id, incident_id, assignee_label, assignee_id, planned_for, started_at, resolved_at, closure_note | |
| `ai_predictions` | id, incident_id (sin FK: se crea antes que la incidencia), model, model_version, category, description, needs_review, reason, latency_ms, input_tokens, output_tokens, cost_usd, raw, created_at | Una fila por llamada, también si falla |
| `ai_usage` | user_id, window_start, count | Límite por usuario y hora |
| `app_config` | key, value (jsonb) | `ai_enabled`, `ai_rate_limit_per_hour`, `ai_budget_usd`, precios |
| `priority_rules`, `sla_targets` | | Valores iniciales = supuestos de diseño |

Integridad **en la base** (restricciones `check`, `unique`, claves foráneas y el trigger de eventos). Reglas de negocio **en `lib/domain/`**. Permisos **en el servidor** (`requireUser`). Cada cosa en un solo lugar.

Vistas SQL para el dashboard (HU-70): `inbox`, `kpi_summary` y las de ranking y categoría. Todas exponen `is_synthetic`.

## 5. Flujos principales

### 5.1 Reportar (C2 → C4)
1. El cliente genera `incidentId` y `clientRequestId` (uuid).
2. Comprime la foto y pide `requestPhotoUpload(incidentId)` → URL PUT firmada. Sube la foto directo al bucket.
3. Sin esperar, llama a `POST /api/ai/classify` y muestra "Analizando tu foto…". La respuesta solo **rellena** el formulario.
4. El estudiante confirma categoría y ubicación, y envía `createIncident(input)`.
5. La acción, en **una transacción**: inserta la incidencia, la foto y el evento `created`; calcula y guarda la prioridad sugerida con su evento. Devuelve `{ id, code }`.
6. Si el mismo `clientRequestId` llega dos veces, devuelve la incidencia existente (sin duplicar).

### 5.2 IA (`POST /api/ai/classify`)
`requireUser("student")` → `ai_enabled` → límite por hora → URL GET firmada → modelo con salida estructurada → validar con Zod (1 reintento) → guardar en `ai_predictions` → responder `{ category, description, needs_review, reason }` o `{ error }`. **Cualquier error deja el formulario en modo manual.** El envío nunca espera a la IA.

### 5.3 Gestionar (M1 → M3)
Toda mutación de mantenimiento es una acción en `app/(maintenance)/mantenimiento/actions.ts`:
`requireUser("maintenance")` → leer estado → `canTransition(from, to)` → transacción (UPDATE + evento). `resolveIncident` además exige la foto de cierre. `confirmPriority` exige motivo si difiere de la sugerida.

### 5.4 Prioridad sugerida
`computePriority({ category, locationType, hasRisk, ageHours })` en `lib/domain/priority.ts`:

| Impacto \ Urgencia | Alta | Media | Baja |
|---|---|---|---|
| **Alto** | P1 | P2 | P3 |
| **Medio** | P2 | P3 | P4 |
| **Bajo** | P3 | P4 | P4 |

Si `hasRisk = true`, el resultado es **P1**. Plazos: P1 24 h · P2 3 d · P3 7 d · P4 14 d (supuestos de diseño).

## 6. Matriz de permisos (`lib/permissions.ts`)

| Acción | student | maintenance | authority |
|---|---|---|---|
| Crear incidencia y subir foto de reporte | ✔ | — | — |
| Ver sus propias incidencias | ✔ | — | — |
| Ver todas las incidencias (bandeja y detalle) | — | ✔ | — |
| Cambiar estado, asignar, resolver, reabrir, confirmar prioridad | — | ✔ | — |
| Subir foto de cierre | — | ✔ | — |
| Ver indicadores agregados (A1, A3, A4) | — | — | ✔ |
| Ver foto y datos operativos de las abiertas en el mapa (A4), sin informante ni descripción | — | — | ✔ |
| Llamar a la IA | ✔ | — | — |

`admin` no tiene pantallas: solo existe para scripts. La autorización siempre se verifica en el servidor; ocultar un botón no es seguridad.

## 7. Variables de entorno

| Variable | Dónde | Origen |
|---|---|---|
| `DATABASE_URL` | Servidor | Referencia a la variable del servicio Postgres de Railway |
| `AUTH_SECRET` | Servidor | Generada con `npx auth secret` |
| `OPENAI_API_KEY` | Servidor | Cuenta de OpenAI con crédito y sin recarga automática |
| `AWS_ENDPOINT_URL`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_S3_BUCKET_NAME`, `AWS_DEFAULT_REGION` | Servidor | Referencias a `ENDPOINT`, `ACCESS_KEY_ID`, `SECRET_ACCESS_KEY`, `BUCKET` y `REGION` del bucket de Railway (§8) |

Nada secreto lleva el prefijo `NEXT_PUBLIC_`.

## 8. Puesta en marcha en Railway

Comprobado en la documentación de Railway el 8 dic 2026. **No se usa `railway.json`**: la configuración por archivo está obsoleta y dejó de aceptarse el 1 dic 2026; los ajustes van en el panel o con la CLI.

1. **Nuevo proyecto** en Railway (plan Hobby).
2. **+ Create → Database → Postgres.**
3. **+ Create → Bucket.** Privado y S3-compatible; el endpoint es `https://t3.storageapi.dev` y usa direcciones *virtual-hosted* (`AWS_S3_FORCE_PATH_STYLE=false`; `true` solo si la pestaña Credentials del bucket lo pide).
4. **+ Create → GitHub Repo** → este repositorio. Ese es el servicio `web`.
5. En `web` → Variables:
   - `DATABASE_URL` = `${{Postgres.DATABASE_URL}}`
   - Del bucket (sus variables se llaman distinto): `AWS_ENDPOINT_URL` = `${{Bucket.ENDPOINT}}`, `AWS_ACCESS_KEY_ID` = `${{Bucket.ACCESS_KEY_ID}}`, `AWS_SECRET_ACCESS_KEY` = `${{Bucket.SECRET_ACCESS_KEY}}`, `AWS_S3_BUCKET_NAME` = `${{Bucket.BUCKET}}`, `AWS_DEFAULT_REGION` = `${{Bucket.REGION}}`
   - `AUTH_SECRET` (nuevo, `npx auth secret`), `RAILPACK_NODE_VERSION=22` y, cuando haya clave, `OPENAI_API_KEY`.
6. En `web` → Settings: comando previo al despliegue `npm run db:migrate`; comando de inicio `npm run start`; genera un dominio público.
7. **CORS del bucket** (una vez, con el dominio ya generado): `railway run npm run bucket:cors -- https://TU-DOMINIO` desde la carpeta del proyecto.
8. Primer despliegue. Después, una sola vez, desde tu máquina y con la URL **pública** de la base (la interna solo existe dentro de Railway): `DATABASE_URL=<DATABASE_PUBLIC_URL> npm run seed:locations`, `seed:users -- --password "…"` y `seed:demo` (este sube las fotos de `smoke/` al bucket si están en tu máquina).

Lo que cambió al hacerlo con la CLI el 8 dic 2026 (`railway init`, `add --database postgres`, `bucket create`, `add --service web --repo …`):

- El Postgres creado por CLI **no trae URL pública**: `railway tcp-proxy create --service Postgres --port 5432` da el host y puerto externos, y se cambia `postgres.railway.internal:5432` de `DATABASE_URL` por ellos para los seeds.
- El bucket se leyó con `railway bucket credentials` (región `auto`, estilo `virtual-host`) y sus valores se copiaron a `web` como variables normales, no como referencias.
- Comando previo y de inicio: mutación `serviceInstanceUpdate` de `railway api` (`preDeployCommand`, `startCommand`), o el panel.
- Los seeds se ejecutan con `railway run --service web sh -c 'export DATABASE_URL=<pública>; npm run seed:…'`, para que lleven también las variables del bucket.
- `incident_events` es de solo inserción: un reporte de prueba creado en producción **no se puede borrar**; probar con cuentas y datos sintéticos o aceptar el rastro.

## 9. Comandos

| Comando | Hace |
|---|---|
| `npm run dev` | Desarrollo local (con `.env.local` apuntando a la base de Railway o a un Postgres local) |
| `npm run db:generate` / `npm run db:migrate` | Genera y aplica migraciones |
| `npm run user:create -- --email --role --name` | Crea un usuario con contraseña cifrada |
| `npm run seed:locations` | Importa el CSV del catálogo (idempotente) |
| `npm run seed:users` | Crea las tres cuentas de demostración |
| `npm run seed:demo` | Carga 44 incidencias de ejemplo (`is_synthetic = true`), 14 con fotos reales de `smoke/` |
| `npm run bucket:cors -- <origen>` | Configura el CORS del bucket para la subida directa desde el navegador |
| `npm run demo:reset` | Borra lo creado en el ensayo y recarga el conjunto de ejemplo (< 60 s) |
| `npm test` | Vitest sobre `lib/domain`, `lib/permissions` y `lib/ai/contract` |

## 10. Código limpio: convenciones

- **Nombres** en inglés en el código (`createIncident`, `canTransition`); textos de la interfaz en español.
- **Funciones cortas y con un propósito.** Si una acción supera ~40 líneas, extrae la parte pura a `lib/domain/`.
- **Sin abstracciones especulativas:** nada de interfaces genéricas, fábricas, inyección de dependencias ni "por si acaso".
- **Errores:** las acciones devuelven `{ ok: true, data } | { ok: false, error: "mensaje para el usuario" }`; no se lanzan excepciones hacia la interfaz.
- **Tipos** desde el esquema de Drizzle y de Zod; no se duplican a mano.
- **Sin comentarios que repitan el código.** Solo el "por qué" de una decisión no obvia.
- **Formato:** ESLint + Prettier por defecto del proyecto; sin reglas propias.

## 11. Riesgos técnicos abiertos

| Riesgo | Mitigación |
|---|---|
| Acceso o precio real de gpt-6-luna sin confirmar | Probar el primer día; si falla, IA apagada con `ai_enabled = false` y reporte manual |
| La autorización vive en el código (sin RLS) | `requireUser` en **toda** acción y ruta; prueba de la matriz con Vitest; lista manual con las tres cuentas |
| El servicio tarda en responder la primera vez tras días sin uso | Abrir la URL y correr `npm run demo:reset` una hora antes de presentar |
| CORS del bucket mal configurado bloquea la subida | Probar la subida desde el celular en el primer despliegue |
| Plan Hobby cancelado o sin saldo antes de la demo | No cancelar hasta después de la presentación |
