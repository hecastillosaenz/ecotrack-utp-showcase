# EcoTrack — Historias atómicas (v0.4 · Railway)

Escala SP: 1, 2, 3, 5. Cada historia es autocontenida; implementar en el orden de las dependencias.

> v0.4 (2 dic 2026): todo corre en Railway (Postgres, app Next.js y bucket). Supabase y Vercel salen del stack. Las historias de autenticación, permisos, almacenamiento, migraciones y despliegue se reescribieron. Los IDs no se renumeran; retiradas: HU-39, 40, 62, 77–80, 90. Los sprints quedan como referencia de orden, no de fechas.

> Cambio del 2 dic 2026: el estudiante usa **celular**; mantenimiento y autoridad usan **PC**, y sus rutas son privadas: el login nunca las ofrece. Actualizadas HU-43, HU-95 y HU-109.
>
> Cambio del 8 dic 2026 (producción real): **se retiran** el acceso rápido (HU-95) y la cinta "Entorno de demostración" (HU-97); todas las cuentas entran con correo `@utp.ac.pa` y contraseña (HU-94); los datos de ejemplo siguen existiendo con un rótulo discreto (HU-92). El mapa usa OpenStreetMap (HU-83). Rediseño de PC (mantenimiento y autoridad) al estilo de una mesa de servicio: riel lateral, barra superior con búsqueda, pestañas con contador, tarjetas con barra de plazo y panel de acciones (solo interfaz; HU-42 a HU-57 y HU-70 a HU-76 conservan sus criterios; ver `UI-UX.md` §3 y M1).
>
> Cambio del 8 dic 2026 (HU-119): se añade la categoría **C7 "Daño en infraestructura"** (grietas, cielo raso, vidrios, puertas, pizarras), que es lo que más aparece en las fotos reales de prueba. Pasan a siete categorías; C6 "Otro" sigue siendo la categoría cuando la IA no identifica el problema. Actualizadas HU-15, 27, 37, 59, 81, 91 y 102, y el catálogo de ubicaciones usa los edificios reales de la UTP (`docs/campus-utp.md`).

## E1 · Acceso y roles

### HU-01 Pantalla de inicio de sesión
- Prioridad: Must · SP: 2 · Sprint: 1 · EDT: 3.1
- Depende de: HU-105, HU-108
- Historia: Como **usuario registrado**, quiero ver una pantalla con correo, contraseña y botón Entrar, para poder acceder a la plataforma.
- Interfaz:
  - Ruta `/login`, componente `LoginForm` con campos `email` y `password` (tipo password) y botón "Entrar" (principal, ancho completo en móvil).
  - Código de pantalla A0 del Backlog (Sección 5.4). Estado de carga: botón deshabilitado con texto "Entrando…".
- Criterios de aceptación:
  - Dado que abro `/login`, cuando se muestra la pantalla, entonces veo los campos de correo y contraseña y el botón Entrar.
  - Dado que dejo un campo vacío, cuando pulso Entrar, entonces se muestra una validación local y no se llama al servidor.
- Fuera de alcance:
  - Registro de usuarios nuevos desde la interfaz (las cuentas se crean con `npm run user:create` o con el script de demostración).
  - Recuperación de contraseña.

### HU-02 Autenticar con Auth.js y conservar la sesión
- Prioridad: Must · SP: 3 · Sprint: 1 · EDT: 3.1
- Depende de: HU-01, HU-04
- Historia: Como **usuario registrado**, quiero iniciar sesión con mi correo y contraseña y mantener la sesión al recargar, para no tener que entrar en cada visita.
- Flujo:
  - Auth.js (v5) con el proveedor `Credentials`, configurado en `lib/auth.ts`.
  - `authorize()` busca el usuario por correo en `users` y compara la contraseña con `bcryptjs.compare` contra `password_hash`.
  - Sesión JWT en cookie httpOnly; el token incluye `id` y `role`. En el servidor se lee con `auth()`. La sesión vence tras **1 hora sin usar la app** (`maxAge` de 3600 s) y cada visita la renueva (B-25, 9 dic 2026).
  - Tras el éxito se aplica la redirección por rol (HU-05).
- Datos y contratos:
  - Tabla `users` (HU-100). Variable de servidor `AUTH_SECRET`.
- Criterios de aceptación:
  - Dado un usuario válido, cuando envía el formulario, entonces se crea una sesión y navega a la vista inicial de su rol.
  - Dado que hay sesión activa, cuando recargo la página, entonces sigo autenticado.
  - Dado que pasó más de una hora sin usar la app, cuando vuelvo, entonces se pide iniciar sesión (la cookie vence a los 60 min).
  - Dado el navegador, cuando inspecciono las cookies, entonces la sesión es httpOnly y no contiene la contraseña.
- Fuera de alcance:
  - Inicio de sesión institucional (SSO), registro desde la interfaz y recuperación de contraseña.

### HU-03 Mostrar error genérico y cerrar sesión
- Prioridad: Must · SP: 1 · Sprint: 1 · EDT: 3.1
- Depende de: HU-02
- Historia: Como **usuario registrado**, quiero recibir un mensaje claro si mis credenciales fallan y poder cerrar sesión, para saber qué ocurrió sin exponer información de la cuenta.
- Interfaz:
  - Mensaje bajo el formulario: "Correo o contraseña incorrectos." (el mismo texto para correo inexistente y contraseña errónea).
  - Límite de intentos (B-27): 5 por correo en 15 minutos, también para correos inexistentes (no revela cuentas); el siguiente, aun con la clave correcta, se rechaza con "Demasiados intentos. Prueba de nuevo en N minutos." Un acierto reinicia el conteo. Se aplica en `authorize()`, así que cubre cualquier ruta de entrada.
  - Opción "Cerrar sesión" en el menú de usuario que llama a `signOut()` de Auth.js y vuelve a `/login`.
- Criterios de aceptación:
  - Dado un correo inexistente o una contraseña errónea, cuando envío el formulario, entonces veo el mismo mensaje genérico.
  - Dado que tengo sesión, cuando elijo Cerrar sesión, entonces vuelvo a `/login` y las rutas protegidas ya no me dejan entrar.

### HU-04 Usuarios con rol y contraseña cifrada
- Prioridad: Must · SP: 2 · Sprint: 1 · EDT: 3.1
- Depende de: HU-100
- Historia: Como **equipo de desarrollo**, quiero que cada usuario tenga un rol y su contraseña se guarde cifrada, para aplicar permisos por rol sin exponer credenciales.
- Flujo:
  - Comando `npm run user:create -- --email x@utp.ac.pa --role student --name "…"` que cifra la contraseña con `bcryptjs.hash` (costo 10) e inserta en `users`. El correo debe ser `@utp.ac.pa` (v0.6: `lib/domain/email.ts`, el script y la restricción `users_email_domain_check`).
  - El rol solo se cambia con ese comando o directamente en la base; ninguna pantalla ni acción expone el cambio de rol.
- Datos y contratos:
  - `users (id uuid PK, email unique, password_hash, full_name, role check in (student, maintenance, authority, admin) default student, created_at)`.
- Criterios de aceptación:
  - Dado el comando, cuando creo un usuario, entonces existe una fila en `users` con su rol y `password_hash` no contiene la contraseña en claro.
  - Dado un usuario `student`, cuando busca en la app una forma de cambiar su rol, entonces no existe ninguna acción que lo permita.

### HU-05 Redirigir por rol y proteger rutas
- Prioridad: Must · SP: 2 · Sprint: 1 · EDT: 3.1
- Depende de: HU-02, HU-04
- Historia: Como **equipo de desarrollo**, quiero que cada rol llegue a su vista inicial y no pueda abrir las rutas de otro, para ver solo lo que me corresponde.
- Flujo:
  - Middleware de Next.js (`middleware.ts`) lee la sesión de Auth.js y el rol guardado en el token.
  - Mapa de aterrizaje: `student` → `/reportar`; `maintenance` → `/mantenimiento`; `authority` → `/autoridad`.
  - Una ruta de otro rol redirige a la vista inicial del rol con el aviso "No tienes acceso a esta sección."
- Criterios de aceptación:
  - Dado un usuario `student`, cuando abre `/mantenimiento`, entonces es redirigido a `/reportar` con el aviso.
  - Dado un usuario sin sesión, cuando abre cualquier ruta protegida, entonces es enviado a `/login`.

### HU-06 Autorización por rol en el servidor (incidencias y fotos)
- Prioridad: Must · SP: 3 · Sprint: 1 · EDT: 3.1
- Depende de: HU-101, HU-04, HU-02
- Historia: Como **equipo de desarrollo**, quiero que toda lectura y escritura de incidencias y fotos pase por una verificación de rol en el servidor, para proteger los datos aunque se llame a la app directamente.
- Flujo:
  - `lib/permissions.ts`: función pura `can(role, action)` con la matriz de permisos (ver docs/ARQUITECTURA.md §6).
  - `requireUser(...roles)` en `lib/auth.ts`: obtiene la sesión con `auth()` y lanza error 403 si el rol no está permitido. Toda acción de servidor y ruta `/api` lo llama primero.
  - `student`: lee e inserta solo incidencias con `reporter_id = session.user.id`; no modifica.
  - `maintenance`: lee todas; modifica solo con las acciones `changeStatus`, `resolveIncident`, `reopenIncident` y `confirmPriority`.
  - `authority`: lee los indicadores agregados (vistas) y, en el mapa (v0.7), la foto, categoría, lugar, prioridad, estado, código y antigüedad de las incidencias **abiertas**. Nunca quién reportó ni la descripción que escribió.
- Criterios de aceptación:
  - Dado un estudiante A, cuando pide la lista de incidencias, entonces solo recibe las suyas.
  - Dado un estudiante, cuando invoca la acción `changeStatus`, entonces recibe 403 y la incidencia no cambia.
- Fuera de alcance:
  - Row Level Security en Postgres (no se usa: la app es el único cliente de la base).

### HU-07 Autorización del resto de las tablas
- Prioridad: Must · SP: 2 · Sprint: 1 · EDT: 3.1
- Depende de: HU-102, HU-06
- Historia: Como **equipo de desarrollo**, quiero que eventos, tareas, ubicaciones y predicciones también respeten la matriz de permisos, para cerrar todos los accesos.
- Datos y contratos:
  - `incident_events`: solo se insertan desde acciones del servidor; un trigger impide UPDATE y DELETE (HU-102).
  - `maintenance_tasks`: lectura y escritura solo `maintenance`.
  - `campus_locations`: lectura para cualquier usuario autenticado; escritura solo por script.
  - `ai_predictions`: escritura solo desde `/api/ai/classify`; lectura `maintenance`.
- Criterios de aceptación:
  - Dado cualquier rol, cuando se intenta UPDATE o DELETE sobre `incident_events`, entonces la base lo rechaza.
  - Dado un estudiante, cuando abre una ruta que lista tareas de mantenimiento, entonces recibe 403.

### HU-08 Bucket privado de Railway y URL firmadas
- Prioridad: Must · SP: 2 · Sprint: 1 · EDT: 3.1
- Depende de: HU-101, HU-106
- Historia: Como **equipo de desarrollo**, quiero guardar las fotos en un bucket privado y servirlas con URL firmadas, para evitar que las imágenes sean públicas.
- Flujo:
  - Bucket de Railway (privado, compatible con S3) con sus credenciales inyectadas como variables del servicio.
  - `lib/storage.ts` con `@aws-sdk/client-s3` y `@aws-sdk/s3-request-presigner`: `getUploadUrl(key, contentType)` (PUT, 5 min) y `getViewUrl(key)` (GET, 5 min).
  - Clave del objeto: `incidents/{incident_id}/{uuid}.jpg`. CORS del bucket permite PUT desde el dominio de la app.
  - Quién puede pedir URL: el dueño sube la foto de reporte mientras la incidencia no existe o está `received`; `maintenance` sube la foto de cierre; el dueño y `maintenance` pueden ver.
- Criterios de aceptación:
  - Dado la URL del objeto sin firma, cuando se abre, entonces responde acceso denegado.
  - Dado una URL firmada vigente, cuando se abre, entonces muestra la imagen; tras 5 minutos deja de funcionar.

### HU-09 Pruebas de la matriz de permisos
- Prioridad: Must · SP: 2 · Sprint: 1 · EDT: 3.1
- Depende de: HU-06, HU-07, HU-08
- Historia: Como **equipo de desarrollo**, quiero pruebas automáticas de la matriz de permisos, para comprobar la seguridad sin hacerlo a mano.
- Flujo:
  - `lib/permissions.test.ts` (Vitest) recorre la matriz rol × acción y compara `can()` con el resultado esperado.
  - Lista corta en `docs/acceptance.md`: abrir 4 rutas protegidas con cada cuenta de demostración y anotar el resultado.
- Criterios de aceptación:
  - Dado `npm test`, cuando se ejecuta, entonces todas las combinaciones rol × acción coinciden con la matriz.
  - Dado que cambio a propósito un permiso en `can()`, cuando vuelvo a ejecutar, entonces la prueba falla indicando la combinación.

## E2 · Reporte de incidencias

### HU-10 Capturar o adjuntar la fotografía
- Prioridad: Must · SP: 2 · Sprint: 1 · EDT: 3.2
- Depende de: HU-108, HU-05
- Historia: Como **estudiante**, quiero tomar o adjuntar una fotografía del problema y verla antes de seguir, para documentar la incidencia sin escribir.
- Interfaz:
  - Ruta `/reportar`, pantalla C2. Botón grande "Tomar foto" con `<input type="file" accept="image/*" capture="environment">`; en escritorio abre el selector de archivos.
  - Vista previa de la imagen con los botones "Repetir" y "Usar esta foto".
- Criterios de aceptación:
  - Dado un celular, cuando pulso Tomar foto, entonces se abre la cámara.
  - Dado una foto tomada, cuando pulso Repetir, entonces se descarta y puedo tomar otra.

### HU-11 Validar y comprimir la imagen en el cliente
- Prioridad: Must · SP: 2 · Sprint: 1 · EDT: 3.2
- Depende de: HU-10
- Historia: Como **estudiante**, quiero que la app valide el tipo y el tamaño de la imagen y la reduzca, para subir rápido y no consumir datos ni presupuesto de IA.
- Flujo:
  - Aceptar solo `image/jpeg`, `image/png`, `image/webp`; rechazar archivos de más de 10 MB con el mensaje "La imagen supera 10 MB."
  - Redimensionar a un máximo de 1.600 px por lado y exportar JPEG con calidad 0,8 (canvas o `browser-image-compression`).
  - Eliminar los metadatos EXIF al reexportar.
- Criterios de aceptación:
  - Dado un PDF o un archivo de 12 MB, cuando lo selecciono, entonces se rechaza con un mensaje y no avanza.
  - Dado una foto de 4.000 px, cuando la acepto, entonces el archivo resultante no excede 1.600 px por lado.

### HU-12 Subir la foto al almacenamiento privado
- Prioridad: Must · SP: 3 · Sprint: 1 · EDT: 3.2
- Depende de: HU-11, HU-08
- Historia: Como **estudiante**, quiero que la foto se suba al almacenamiento privado y quede registrada, para conservar la evidencia de la incidencia.
- Flujo:
  - Generar `incident_id` (uuid) en el cliente al abrir el flujo.
  - Pedir una URL de subida a la acción `requestPhotoUpload(incidentId)` y subir con `fetch(url, { method: "PUT" })`, mostrando progreso.
  - Guardar la clave en el estado local; el registro en `incident_photos` lo crea `createIncident` (HU-19).
- Datos y contratos:
  - `incident_photos (id, incident_id, storage_key, kind[report|closure], created_at)`.
- Criterios de aceptación:
  - Dado una foto válida, cuando termina la subida, entonces el objeto existe en el bucket y el flujo avanza a la ubicación.
  - Dado una falla de red durante la subida, cuando ocurre, entonces se muestra el aviso "No se pudo subir la foto. Inténtalo de nuevo." y se conserva la vista previa.

### HU-13 Selector jerárquico edificio → piso → espacio
- Prioridad: Must · SP: 3 · Sprint: 1 · EDT: 3.2
- Depende de: HU-88, HU-108
- Historia: Como **estudiante**, quiero elegir edificio, piso y espacio en listas dependientes, para ubicar la incidencia con precisión sin escribir.
- Datos y contratos:
  - Consulta a `campus_locations (id, parent_id, level[building|floor|space], name, type, lat?, lng?)` con carga única del árbol y filtrado en memoria.
  - El valor guardado es el `id` del nodo más específico elegido.
- Interfaz:
  - Componente `LocationPicker` con tres selectores en cascada; cada selección habilita el siguiente. Pantalla C3 (Sección 5.4).
- Criterios de aceptación:
  - Dado que elijo un edificio, cuando se abre el selector de piso, entonces solo muestra los pisos de ese edificio.
  - Dado que cambio de edificio, cuando lo hago, entonces se reinician piso y espacio.

### HU-14 Reglas de obligatoriedad de la ubicación
- Prioridad: Must · SP: 1 · Sprint: 1 · EDT: 3.2
- Depende de: HU-13
- Historia: Como **estudiante**, quiero que el edificio sea obligatorio y el espacio opcional, para no bloquear el reporte por falta de detalle.
- Criterios de aceptación:
  - Dado que no he elegido edificio, cuando intento enviar, entonces el botón Enviar permanece deshabilitado y se indica el campo faltante.
  - Dado un edificio y un piso sin espacio, cuando envío, entonces el reporte se acepta con la ubicación al nivel del piso.
  - Dado el flujo completo tras la foto, cuando elijo la ubicación, entonces requiere como máximo tres toques.

### HU-15 Selector de las siete categorías
- Prioridad: Must · SP: 2 · Sprint: 1 · EDT: 3.2
- Depende de: HU-108
- Historia: Como **estudiante**, quiero ver las siete categorías con nombre completo e ícono y elegir una, para clasificar el problema sin ambigüedad.
- Interfaz:
  - Componente `CategoryPicker`: siete chips grandes (C1–C7, con C6 "Otro" al final) con ícono de Lucide y nombre completo (Sección 5.3 del documento de proyecto).
  - Sin sugerencia de IA, la categoría preseleccionada es C6 "Otro" y se pide confirmarla con el botón "Confirmar categoría".
- Criterios de aceptación:
  - Dado el formulario sin sugerencia de IA, cuando se muestra, entonces C6 aparece preseleccionada pero sin confirmar.
  - Dado que elijo C2, cuando confirmo, entonces el valor del formulario es `category = "C2"`.

### HU-16 Descripción opcional de 280 caracteres
- Prioridad: Must · SP: 1 · Sprint: 1 · EDT: 3.2
- Depende de: HU-15
- Historia: Como **estudiante**, quiero añadir una descripción breve si quiero, para aportar contexto sin que sea obligatorio.
- Interfaz:
  - Campo de texto multilínea con contador "n/280"; el límite se aplica en el cliente y con un CHECK de base de datos.
- Criterios de aceptación:
  - Dado un texto de 300 caracteres, cuando lo escribo, entonces el campo no admite más de 280.
  - Dado que la IA propuso una descripción, cuando la edito, entonces se conserva mi versión.

### HU-17 Registrar la corrección de la categoría sugerida
- Prioridad: Must · SP: 1 · Sprint: 1 · EDT: 3.2
- Depende de: HU-15
- Historia: Como **estudiante**, quiero que el sistema recuerde si cambié la categoría que propuso la IA, para medir la utilidad de la sugerencia.
- Datos y contratos:
  - Columnas en `incidents`: `category` (final), `category_suggested` (nullable), `category_corrected` (boolean, `true` si ambas existen y difieren).
- Criterios de aceptación:
  - Dado que la IA sugirió C1 y confirmo C3, cuando envío, entonces `category_suggested = C1`, `category = C3` y `category_corrected = true`.
  - Dado que no hubo sugerencia, cuando envío, entonces `category_suggested` es nulo y `category_corrected = false`.

### HU-18 Casilla "hay riesgo para las personas"
- Prioridad: Must · SP: 1 · Sprint: 1 · EDT: 3.2
- Depende de: HU-108
- Historia: Como **estudiante**, quiero marcar si el problema representa un riesgo para las personas, para que se atienda con urgencia.
- Datos y contratos:
  - Columna `incidents.has_risk boolean not null default false`; alimenta la regla de seguridad de la priorización (HU `prio-safety`).
- Interfaz:
  - Casilla opcional con la etiqueta "⚠ Hay riesgo para las personas" en la pantalla C3.
- Criterios de aceptación:
  - Dado que marco la casilla, cuando envío, entonces la incidencia se guarda con `has_risk = true`.

### HU-19 Crear la incidencia y su primer evento
- Prioridad: Must · SP: 3 · Sprint: 1 · EDT: 3.2
- Depende de: HU-12, HU-14, HU-17, HU-16, HU-18, HU-102, HU-06
- Historia: Como **estudiante**, quiero enviar mi reporte y que quede registrado como Recibido, para iniciar el seguimiento de la incidencia.
- Flujo:
  - Acción de servidor `createIncident(input)` en `app/(student)/reportar/actions.ts`; valida `input` con Zod y llama a `requireUser("student")`.
  - En una sola transacción (`db.transaction`): inserta en `incidents` con `status = "received"` y `reporter_id = session.user.id`; inserta la foto en `incident_photos (kind = "report")`; inserta el evento `created` en `incident_events`.
  - Devuelve `{ id, code }`.
- Datos y contratos:
  - Entrada: `{ id, clientRequestId, category, categorySuggested, description, locationId, hasRisk, photoKey }`.
- Criterios de aceptación:
  - Dado un formulario válido, cuando se envía, entonces existen una fila en `incidents` con estado `received`, una en `incident_photos` y un evento `created`.
  - Dado una falla a mitad de la transacción, cuando ocurre, entonces no queda ninguna de las tres filas.
- Fuera de alcance:
  - El análisis de IA y el cálculo de prioridad (HU-30, HU-63) se disparan después, sin bloquear esta acción.

### HU-20 Código de seguimiento y pantalla "Enviado"
- Prioridad: Must · SP: 2 · Sprint: 1 · EDT: 3.2
- Depende de: HU-19
- Historia: Como **estudiante**, quiero recibir un código de seguimiento al enviar, para saber que mi reporte fue recibido.
- Datos y contratos:
  - `incidents.code text unique`, formato `ECO-0001` generado por una secuencia de Postgres dentro de `createIncident`.
- Interfaz:
  - Ruta `/reportar/enviado/[code]`, pantalla C4: confirmación, código en grande, botones "Ver mis reportes" y "Reportar otro".
- Criterios de aceptación:
  - Dado un envío exitoso, cuando termina, entonces veo la pantalla Enviado con un código `ECO-####` único.
  - Dado dos envíos, cuando se crean, entonces sus códigos son distintos y consecutivos.

### HU-21 Conservar el formulario y reintentar sin duplicar
- Prioridad: Must · SP: 3 · Sprint: 1 · EDT: 3.2
- Depende de: HU-19
- Historia: Como **estudiante**, quiero que, si falla la red, mi reporte siga en pantalla y pueda reintentar sin crear dos, para no perder el trabajo hecho en campo.
- Flujo:
  - El cliente genera un `client_request_id` (uuid) por intento de reporte y lo envía en `createIncident`.
  - `incidents.client_request_id` es único: un reintento con el mismo valor devuelve la incidencia ya creada en lugar de insertar otra.
  - Ante un error de red se muestra "No se pudo enviar. Tu reporte sigue aquí; inténtalo de nuevo." y el formulario conserva sus valores.
- Criterios de aceptación:
  - Dado un envío que falló por red, cuando pulso Reintentar, entonces se crea una sola incidencia.
  - Dado un envío exitoso cuya respuesta se perdió, cuando reintento, entonces recibo el mismo código y no se crea otra incidencia.

### HU-22 Lista de mis reportes
- Prioridad: Must · SP: 2 · Sprint: 1 · EDT: 3.2
- Depende de: HU-20
- Historia: Como **estudiante**, quiero ver la lista de mis reportes con su estado, para saber qué pasó con lo que reporté.
- Datos y contratos:
  - Consulta en el servidor a `incidents` filtrada por `reporter_id = session.user.id` con unión a `campus_locations`.
- Interfaz:
  - Ruta `/mis-reportes`, pantalla C5: tarjetas con código, categoría, ubicación (edificio · piso), fecha y etiqueta de estado. Orden: más reciente primero.
  - Estado vacío: "Aún no has reportado nada. Empieza con una foto." con botón a `/reportar`.
- Criterios de aceptación:
  - Dado un estudiante con tres reportes, cuando abre Mis reportes, entonces ve exactamente esos tres.
  - Dado un estudiante sin reportes, cuando abre la pantalla, entonces ve el estado vacío.

### HU-23 Detalle del reporte con línea de tiempo
- Prioridad: Must · SP: 3 · Sprint: 1 · EDT: 3.2
- Depende de: HU-22, HU-08
- Historia: Como **estudiante**, quiero abrir un reporte y ver su foto y su historial de estados, para seguir su avance.
- Interfaz:
  - Ruta `/mis-reportes/[id]`, pantalla C6: foto (URL firmada), ubicación, categoría, descripción y componente `Timeline`.
  - `Timeline` recibe la lista de eventos de `incident_events` ordenada por fecha y pinta un punto por evento con texto y fecha/hora.
- Criterios de aceptación:
  - Dado un reporte con tres eventos, cuando abro el detalle, entonces veo tres puntos en orden cronológico.
  - Dado un reporte de otro usuario, cuando intento abrir su URL, entonces recibo "No encontrado".

### HU-24 Estados en el lenguaje del usuario
- Prioridad: Must · SP: 1 · Sprint: 1 · EDT: 3.2
- Depende de: HU-22
- Historia: Como **estudiante**, quiero ver los estados con nombres claros, para entender el avance sin tecnicismos.
- Datos y contratos:
  - Mapa único `STATUS_LABEL`: `received` → "Recibido", `validated` → "Validado", `assigned` → "Asignado", `in_progress` → "En atención", `resolved` → "Resuelto", `reopened` → "Reabierto", `duplicate` → "Duplicado", `cancelled` → "Cancelado".
- Criterios de aceptación:
  - Dado cualquier estado, cuando se muestra en una vista de estudiante, entonces usa el texto del mapa y un ícono, no solo color.

### HU-25 Coordenadas de los edificios en el catálogo
- Prioridad: Could · SP: 1 · Sprint: 3 · EDT: 3.2
- Depende de: HU-88
- Historia: Como **estudiante**, quiero que cada edificio del catálogo tenga latitud y longitud aproximadas, para poder sugerir el edificio más cercano.
- Datos y contratos:
  - Columnas `lat`, `lng` (numeric, nullable) solo en los nodos `level = "building"`; se completan en el CSV del catálogo.
- Criterios de aceptación:
  - Dado el catálogo importado, cuando consulto los edificios, entonces los que tienen coordenadas las exponen y los demás las dejan nulas.

### HU-26 Sugerir el edificio con la ubicación del dispositivo
- Prioridad: Could · SP: 2 · Sprint: 3 · EDT: 3.2
- Depende de: HU-25, HU-13
- Historia: Como **estudiante**, quiero que la app sugiera el edificio según mi ubicación, para ahorrar toques al reportar.
- Flujo:
  - Botón "Usar mi ubicación" que llama a `navigator.geolocation.getCurrentPosition` solo tras tocarlo.
  - Calcula en el cliente el edificio más cercano (distancia haversine) y lo preselecciona como sugerencia editable; las coordenadas no se envían ni se guardan.
- Criterios de aceptación:
  - Dado que concedo el permiso, cuando pulso el botón, entonces el selector sugiere el edificio más cercano y puedo cambiarlo.
  - Dado que deniego el permiso, cuando ocurre, entonces el flujo manual no cambia y no aparece ningún error bloqueante.

## E3 · IA de visión

### HU-27 Contrato JSON y validador de la respuesta
- Prioridad: Must · SP: 2 · Sprint: 2 · EDT: 4.2
- Depende de: HU-102
- Historia: Como **estudiante**, quiero definir y validar el contrato de salida del modelo, para que una respuesta mal formada nunca llegue a la interfaz.
- Datos y contratos:
  - Esquema (zod) `{ category: "C1"|…|"C7", description: string (≤ 280), needs_review: boolean, reason: string | null }`. Se valida en el servidor.
- Criterios de aceptación:
  - Dado un JSON con una categoría "C9", cuando se valida, entonces falla.
  - Dado un JSON válido, cuando se valida, entonces devuelve el objeto tipado.

### HU-28 Función de servidor que llama al modelo
- Prioridad: Must · SP: 3 · Sprint: 2 · EDT: 4.2
- Depende de: HU-27, HU-106, HU-34
- Historia: Como **estudiante**, quiero una función de servidor que envíe la fotografía al modelo y devuelva la sugerencia, para proponer la categoría y la descripción.
- Flujo:
  - `POST /api/ai/classify` recibe `{ incidentId, photoKey }`, verifica la sesión y que `ai_enabled = true`.
  - Genera una URL firmada corta de la imagen con `getViewUrl` (HU-08) y llama a la API del proveedor con el modelo `gpt-6-luna`, el prompt versionado `PROMPT_V2` y salida estructurada.
  - Valida la respuesta con el contrato; ante JSON inválido hace un solo reintento.
  - Devuelve `{ category, description, needs_review, reason }` o `{ error: "ai_unavailable" }`.
- Datos y contratos:
  - El prompt vive en `lib/ai/prompt.ts` con una constante `PROMPT_VERSION`; describe solo lo visible, no infiere causas ni urgencia. Un contenedor en su sitio, con bolsa y sin residuos fuera ni desbordados, no es una incidencia (`PROMPT_V2`).
- Criterios de aceptación:
  - Dado una foto de residuos, cuando llamo al endpoint, entonces devuelve una respuesta que cumple el contrato.
  - Dado una foto de un contenedor en buen estado y sin residuos fuera, cuando llamo al endpoint, entonces devuelve `needs_review = true` y no sugiere "Residuos".
  - Dado `ai_enabled = false`, cuando llamo al endpoint, entonces devuelve `ai_unavailable` sin llamar al proveedor.
- Fuera de alcance:
  - Reglas de límite de uso y presupuesto (HU `costo-limit`, `costo-alert`).

### HU-29 Registrar cada predicción
- Prioridad: Must · SP: 2 · Sprint: 2 · EDT: 4.2
- Depende de: HU-28, HU-102
- Historia: Como **estudiante**, quiero guardar cada predicción con su modelo, versión, latencia, tokens y costo estimado, para auditar la IA y calcular su costo real.
- Datos y contratos:
  - Inserción en `ai_predictions` desde `/api/ai/classify`; `cost_usd = input_tokens × precio_entrada + output_tokens × precio_salida` con los precios en `app_config`.
  - Se guarda también la respuesta original (`raw`) sin sobrescribirla.
- Criterios de aceptación:
  - Dado una llamada exitosa, cuando termina, entonces existe una fila en `ai_predictions` con todos los campos completos.
  - Dado una llamada fallida, cuando termina, entonces se registra una fila con el error y sin categoría.

### HU-30 Disparo asíncrono sin bloquear el reporte
- Prioridad: Must · SP: 3 · Sprint: 2 · EDT: 4.2
- Depende de: HU-28, HU-12
- Historia: Como **estudiante**, quiero que el análisis se inicie al subir la foto y no frene mi reporte, para reportar en menos de 30 segundos.
- Flujo:
  - Al terminar `foto-upload`, el cliente llama a `/api/ai/classify` sin esperar y marca el estado local `analyzing`.
  - Al responder, el resultado se guarda en el estado del formulario; si el usuario ya envió el reporte, la respuesta se descarta.
  - El botón Enviar nunca depende de la respuesta de la IA.
- Criterios de aceptación:
  - Dado una foto subida, cuando la IA tarda 6 s, entonces puedo completar y enviar el reporte sin esperar.
  - Dado una respuesta que llega tras el envío, cuando llega, entonces no modifica la incidencia ya creada.

### HU-31 Tarjeta de sugerencia en el formulario
- Prioridad: Must · SP: 3 · Sprint: 2 · EDT: 4.2
- Depende de: HU-30, HU-15, HU-16
- Historia: Como **estudiante**, quiero ver la categoría y la descripción propuestas, con un sello de IA, y poder editarlas, para confirmar rápido sin perder el control.
- Interfaz:
  - Tarjeta en C3 con el sello "Sugerido por IA", la categoría preseleccionada y la descripción prellenada; ambos editables. Mensaje mientras analiza: "Analizando tu foto…".
- Criterios de aceptación:
  - Dado una sugerencia C2, cuando llega, entonces `CategoryPicker` la preselecciona y la descripción se rellena.
  - Dado que edito la descripción, cuando envío, entonces se guarda mi versión y `category_suggested` conserva el valor de la IA.

### HU-32 Modo manual ante fallo, tiempo de espera o JSON inválido
- Prioridad: Must · SP: 2 · Sprint: 2 · EDT: 4.2
- Depende de: HU-30
- Historia: Como **estudiante**, quiero que, si la IA falla o tarda, el formulario siga en modo manual, para poder reportar siempre.
- Flujo:
  - Tiempo de espera de 8 s en el cliente; ante error, tiempo agotado o `ai_unavailable`, se oculta la tarjeta y se muestra "No pudimos sugerir una categoría. Elígela tú."
- Criterios de aceptación:
  - Dado que el proveedor devuelve error 500, cuando ocurre, entonces el formulario queda manual y puedo enviar.
  - Dado un tiempo de espera agotado, cuando ocurre, entonces no se muestra ningún error bloqueante.

### HU-33 Avisar cuando la foto no es concluyente
- Prioridad: Should · SP: 2 · Sprint: 2 · EDT: 4.2
- Depende de: HU-31
- Historia: Como **estudiante**, quiero ser avisado cuando la imagen no permite clasificar, para elegir yo la categoría sin frustración.
- Flujo:
  - Si `needs_review = true`, la categoría queda en C6, se muestra "No vemos un problema claro en la foto. Si lo hay, elige la categoría; si no, no envíes el reporte." y el reporte puede enviarse.
  - La `reason` se guarda en `ai_predictions`.
- Criterios de aceptación:
  - Dado `needs_review = true`, cuando llega la respuesta, entonces C6 queda preseleccionada y se muestra el aviso.
  - Dado ese caso, cuando envío, entonces el reporte se crea con normalidad.

### HU-34 Interruptor para desactivar la IA
- Prioridad: Must · SP: 1 · Sprint: 2 · EDT: 4.4
- Depende de: HU-103
- Historia: Como **equipo de desarrollo**, quiero poder desactivar la IA con un valor de configuración, para seguir operando si el modelo falla o el costo se dispara.
- Datos y contratos:
  - Lectura de `app_config.ai_enabled` en cada llamada a `/api/ai/classify` (caché de 30 s).
- Criterios de aceptación:
  - Dado `ai_enabled = false`, cuando se abre el formulario, entonces no se solicita ninguna sugerencia y no aparece la tarjeta.

### HU-35 Límite de solicitudes y de tamaño
- Prioridad: Must · SP: 3 · Sprint: 2 · EDT: 4.4
- Depende de: HU-28
- Historia: Como **equipo de desarrollo**, quiero limitar cuántas solicitudes a la IA puede hacer un usuario y el tamaño de la imagen, para proteger el tope de gasto y la clave.
- Datos y contratos:
  - Contador por usuario y hora: tabla `ai_usage (user_id, window_start, count)` con upsert atómico; límite `ai_rate_limit_per_hour` (inicial 10).
  - Rechazo si la imagen supera 2 MB tras la compresión.
  - Respuesta `429 { error: "rate_limited" }`.
- Criterios de aceptación:
  - Dado un usuario con 10 solicitudes en la hora, cuando hace la undécima, entonces recibe `429` y el formulario pasa a modo manual.
  - Dado una imagen de 3 MB, cuando se envía a `/api/ai/classify`, entonces se rechaza.

### HU-36 Gasto acumulado y alerta al 80 %
- Prioridad: Must · SP: 2 · Sprint: 2 · EDT: 4.4
- Depende de: HU-29
- Historia: Como **equipo de desarrollo**, quiero consultar el gasto acumulado de la IA y recibir una alerta al alcanzar el 80 % del tope, para no superar el presupuesto de US$ 5–10.
- Datos y contratos:
  - Vista `ai_spend` = suma de `cost_usd` en `ai_predictions`; comparación con `app_config.ai_budget_usd`.
  - Al superar el 80 % se escribe un registro en `ai_alerts` y se muestra un banner en la vista de mantenimiento; al superar el 100 %, `ai_enabled` pasa a `false`.
- Criterios de aceptación:
  - Dado un gasto acumulado del 81 % del tope, cuando se registra la siguiente predicción, entonces se crea la alerta.
  - Dado un gasto del 100 %, cuando se registra, entonces la IA queda desactivada.

### HU-37 Banco de fotos de prueba y manifiesto
- Prioridad: Must · SP: 1 · Sprint: 2 · EDT: 4.3
- Depende de: HU-106
- Historia: Como **equipo de desarrollo**, quiero un banco de 5 o más fotografías reales con su etiqueta y su origen, para ejecutar la prueba de humo de la IA con datos fijos.
- Datos y contratos:
  - CSV `smoke/manifest.csv`: `image_id`, `file`, `label` (C1–C7 o `none`), `kind` (clara|ambigua|sin_incidencia), `source` (campus|equivalente|publica).
  - Composición mínima: 3 casos claros, 1 ambigua y 1 sin incidencia clara; si el equipo aporta más fotos, se agregan sin cambiar los criterios.
- Criterios de aceptación:
  - Dado el manifiesto, cuando ejecuto la validación, entonces confirma al menos 5 imágenes e incluye las tres clases de `kind`.
  - Dado una fila sin origen, cuando valido, entonces falla indicando la fila.
- Fuera de alcance:
  - Cobertura equilibrada de las siete categorías: con 5 fotos no se mide la calidad del modelo.

### HU-38 Ejecutar la prueba de humo con el banco
- Prioridad: Must · SP: 2 · Sprint: 2 · EDT: 4.3
- Depende de: HU-28, HU-37
- Historia: Como **equipo de desarrollo**, quiero ejecutar la clasificación sobre cada foto del banco y revisar categoría, costo, formato y latencia, para comprobar que el flujo funciona antes de gastar presupuesto en otra cosa.
- Flujo:
  - `scripts/smoke-run.ts` usa la misma función de clasificación de la aplicación y muestra por foto: categoría devuelta, `needs_review`, validez del JSON, intentos, latencia, tokens y costo.
- Criterios de aceptación:
  - Dado el banco, cuando ejecuto el script, entonces imprime una fila por foto y el costo total.
  - Dado un costo por imagen superior a tres veces lo estimado, cuando se detecta, entonces el script se detiene y lo indica.
- Fuera de alcance:
  - Métricas agregadas (F1, recall, intervalos de confianza): con 5 fotos no son interpretables.

### HU-41 Registrar el resultado de la prueba de humo
- Prioridad: Must · SP: 1 · Sprint: 2 · EDT: 4.3
- Depende de: HU-38
- Historia: Como **equipo de desarrollo**, quiero registrar si cada criterio de la prueba de humo pasa o no pasa y qué acción se toma, para cerrar si la IA entra al demo.
- Flujo:
  - Completar `docs/prueba-humo-ia.md` con «pasa» o «no pasa» por criterio (JSON válido, casos evidentes, falla controlada, latencia y costo, reporte manual con la IA apagada; Sección 7.5 del documento de proyecto) y la acción elegida: aprobar, ajustar el prompt, comparar GPT-6.1 Sol o desactivar la IA.
- Criterios de aceptación:
  - Dado el resultado de la corrida, cuando se completa el archivo, entonces cada criterio tiene un «pasa/no pasa» y una observación.
  - Dado que algún criterio no pasa, cuando se redacta la decisión, entonces indica la acción elegida y por qué.
- Fuera de alcance:
  - Umbrales numéricos de calidad y tasas de acierto.

## E4 · Gestión operativa

### HU-42 Consulta de la bandeja ordenada
- Prioridad: Must · SP: 2 · Sprint: 2 · EDT: 3.3
- Depende de: HU-103, HU-06
- Historia: Como **personal de mantenimiento**, quiero una consulta que ordene las incidencias por prioridad y antigüedad, para ver primero lo más urgente.
- Datos y contratos:
  - Vista `inbox` con `incidents` + ubicación + prioridad efectiva (`coalesce(confirmed_priority, suggested_priority, "P3")`), orden: P1→P4, luego `created_at` ascendente. Excluye `duplicate` y `cancelled` por defecto.
- Criterios de aceptación:
  - Dado incidencias P2 antiguas y P1 recientes, cuando consulto la vista, entonces las P1 aparecen primero.
  - Dado dos P2, cuando consulto, entonces la más antigua aparece antes.

### HU-43 Pantalla de la bandeja
- Prioridad: Must · SP: 3 · Sprint: 2 · EDT: 3.3
- Depende de: HU-42, HU-109
- Historia: Como **personal de mantenimiento**, quiero ver la bandeja como una tabla, para decidir qué atender.
- Interfaz:
  - Ruta `/mantenimiento`, pantalla M1: tabla con `PriorityBadge`, miniatura, código, categoría, ubicación, `StatusBadge`, antigüedad ("hace 3 d") y plazo. Diseñada para PC (desde 1024 px); toda la fila abre la incidencia.
  - Se muestran 48 incidencias en el orden de la vista; **Mostrar más** añade otras 48 sin perder la posición. Los filtros, las pestañas y la búsqueda vuelven a las primeras 48.
- Criterios de aceptación:
  - Dado 20 incidencias, cuando abro la bandeja, entonces veo 20 filas ordenadas como la vista.
  - Dado más de 48 incidencias abiertas, cuando abro la bandeja, entonces veo las 48 primeras, "48 de N incidencias" y "Mostrar más".
  - Dado que pulso "Mostrar más", cuando responde, entonces veo 96 sin repetidas ni saltos y sin volver arriba; al llegar a N el botón desaparece.
  - Dado que no hay incidencias abiertas, cuando abro la bandeja, entonces veo el estado vacío "Sin incidencias pendientes."

### HU-44 Filtros combinables
- Prioridad: Must · SP: 3 · Sprint: 2 · EDT: 3.3
- Depende de: HU-43
- Historia: Como **personal de mantenimiento**, quiero filtrar por estado, categoría, edificio y prioridad a la vez, para encontrar rápido lo que busco.
- Interfaz:
  - Barra de filtros con chips; los filtros se reflejan en la URL (`?status=…&category=…`) y se aplican en la consulta.
- Criterios de aceptación:
  - Dado los filtros categoría C1 y edificio X, cuando los aplico, entonces solo veo incidencias que cumplen ambos.
  - Dado que limpio los filtros, cuando lo hago, entonces vuelve la lista completa.

### HU-45 Verificar el rendimiento de la bandeja
- Prioridad: Must · SP: 1 · Sprint: 2 · EDT: 3.3
- Depende de: HU-44, HU-93
- Historia: Como **personal de mantenimiento**, quiero comprobar que la bandeja carga en menos de 2 segundos con 200 incidencias, para cumplir el criterio de uso.
- Criterios de aceptación:
  - Dado 200 incidencias cargadas, cuando abro la bandeja en el entorno desplegado, entonces la lista es visible en menos de 2 s.

### HU-46 Detalle de una incidencia
- Prioridad: Must · SP: 3 · Sprint: 2 · EDT: 3.3
- Depende de: HU-43, HU-08
- Historia: Como **personal de mantenimiento**, quiero ver la foto, la ubicación, la categoría y la descripción de una incidencia, para actuar con toda la información.
- Interfaz:
  - Ruta `/mantenimiento/[id]`, pantalla M2: foto (URL firmada), ubicación jerárquica, categoría sugerida y confirmada, descripción, código y marca de riesgo si existe.
- Criterios de aceptación:
  - Dado una incidencia con riesgo, cuando abro el detalle, entonces se muestra la marca "Hay riesgo para las personas".
  - Dado que la IA sugirió C1 y el usuario confirmó C3, cuando abro el detalle, entonces veo ambas categorías.

### HU-47 Línea de tiempo en el detalle
- Prioridad: Must · SP: 2 · Sprint: 2 · EDT: 3.3
- Depende de: HU-46, HU-23
- Historia: Como **personal de mantenimiento**, quiero ver el historial de eventos de la incidencia, para saber qué se hizo y quién lo hizo.
- Interfaz:
  - Reutiliza el componente `Timeline` mostrando además el actor (nombre) y las notas de cada evento.
- Criterios de aceptación:
  - Dado una incidencia con un cambio de estado, cuando abro el detalle, entonces el evento muestra estado anterior, nuevo, actor y hora.

### HU-48 Mostrar prioridad sugerida y confirmada
- Prioridad: Must · SP: 1 · Sprint: 2 · EDT: 3.3
- Depende de: HU-46
- Historia: Como **personal de mantenimiento**, quiero ver por separado la prioridad sugerida y la confirmada, para entender cuánto coincide el criterio automático con la decisión.
- Interfaz:
  - Dos insignias rotuladas "Sugerida" y "Confirmada"; si no hay confirmada, "Pendiente de confirmar". Muestra la justificación (`suggested_priority_reason`).
- Criterios de aceptación:
  - Dado una incidencia sin confirmar, cuando abro el detalle, entonces veo la sugerida y "Pendiente de confirmar".

### HU-49 Validar y aplicar transiciones de estado
- Prioridad: Must · SP: 3 · Sprint: 2 · EDT: 3.3
- Depende de: HU-102, HU-07
- Historia: Como **personal de mantenimiento**, quiero que el servidor solo permita transiciones válidas de estado, para garantizar el ciclo de vida.
- Flujo:
  - `lib/domain/transitions.ts`: tabla `TRANSITIONS` y función pura `canTransition(from, to)`.
  - Permitidas: received → validated | duplicate | cancelled; validated → assigned | cancelled; assigned → in_progress | cancelled; in_progress → resolved; resolved → reopened; reopened → in_progress.
  - Acción `changeStatus(incidentId, toStatus, note)`: `requireUser("maintenance")`, lee el estado actual, rechaza si `canTransition` es falso, actualiza `status` y `updated_at`.
- Criterios de aceptación:
  - Dado una incidencia `received`, cuando solicito `in_progress`, entonces la acción la rechaza con un mensaje.
  - Dado `received`, cuando solicito `validated`, entonces el estado cambia.
  - Dado `npm test`, cuando se ejecuta, entonces `canTransition` cubre todas las transiciones de la tabla.

### HU-50 Evento inmutable en cada cambio
- Prioridad: Must · SP: 2 · Sprint: 2 · EDT: 3.3
- Depende de: HU-49
- Historia: Como **personal de mantenimiento**, quiero que cada cambio de estado deje un evento con actor, estados y hora, para auditar y calcular tiempos.
- Flujo:
  - Dentro de `changeStatus`, en la misma transacción, insertar en `incident_events (type = "status_changed", from_status, to_status, actor_id, note)`.
  - Al pasar a `resolved`, completar `incidents.resolved_at`.
- Criterios de aceptación:
  - Dado un cambio de estado, cuando se ejecuta, entonces existe un evento nuevo con los estados correctos y el `actor_id` de quien lo hizo.
  - Dado que falla el UPDATE, cuando ocurre, entonces no queda el evento (transacción atómica).

### HU-51 Botones de transición según el estado
- Prioridad: Must · SP: 2 · Sprint: 2 · EDT: 3.3
- Depende de: HU-50, HU-46
- Historia: Como **personal de mantenimiento**, quiero ver solo las acciones permitidas para el estado actual, para evitar errores.
- Interfaz:
  - En M2, un botón principal por estado: Validar, Asignar, Iniciar atención, Resolver; acciones secundarias: Duplicado, Cancelar (con motivo). Los botones no permitidos no se muestran.
- Criterios de aceptación:
  - Dado una incidencia `validated`, cuando abro el detalle, entonces el botón principal es "Asignar".
  - Dado que pulso Validar, cuando la función responde, entonces el estado y la línea de tiempo se actualizan sin recargar.

### HU-52 Asignar un responsable
- Prioridad: Must · SP: 3 · Sprint: 2 · EDT: 3.3
- Depende de: HU-51, HU-102
- Historia: Como **personal de mantenimiento**, quiero asignar un responsable de una lista de personas o cuadrillas, para dar seguimiento ordenado.
- Flujo:
  - Al elegir "Asignar", se abre una hoja con la lista de responsables (`users` con rol `maintenance` más etiquetas de cuadrilla fijas en `app_config`).
  - La función `assign_incident(p_incident_id, p_assignee_id | p_assignee_label)` crea o actualiza `maintenance_tasks`, cambia a `assigned` y registra el evento con el responsable.
- Criterios de aceptación:
  - Dado una incidencia validada, cuando asigno una cuadrilla, entonces pasa a `assigned` y el detalle muestra al responsable.
  - Dado el evento de asignación, cuando lo veo en la línea de tiempo, entonces indica el responsable.

### HU-53 Marcar duplicado o cancelado con motivo
- Prioridad: Must · SP: 2 · Sprint: 2 · EDT: 3.3
- Depende de: HU-51
- Historia: Como **personal de mantenimiento**, quiero marcar una incidencia como Duplicado o Cancelado indicando el motivo, para mantener limpia la bandeja sin perder el registro.
- Flujo:
  - Duplicado y Cancelado exigen una nota; son estados terminales y la incidencia desaparece de la bandeja por defecto.
  - Para Duplicado se elige además la incidencia original (`incidents.duplicate_of`).
- Criterios de aceptación:
  - Dado que marco Cancelado sin nota, cuando confirmo, entonces el sistema pide el motivo.
  - Dado un Duplicado vinculado, cuando consulto la original, entonces puedo ver cuántos duplicados tiene.

### HU-54 Hoja de resolución con foto
- Prioridad: Must · SP: 3 · Sprint: 2 · EDT: 3.3
- Depende de: HU-51, HU-12
- Historia: Como **personal de mantenimiento**, quiero una hoja para resolver la incidencia adjuntando una foto del trabajo terminado, para dejar constancia verificable.
- Interfaz:
  - Pantalla M3: hoja inferior con la captura de foto (reutiliza `foto-capture`), nota opcional y botón "Marcar como resuelta" deshabilitado hasta adjuntar la foto.
- Criterios de aceptación:
  - Dado que no he adjuntado foto, cuando miro la hoja, entonces el botón de resolver está deshabilitado.
  - Dado una foto adjunta, cuando resuelvo, entonces la hoja se cierra y la incidencia aparece como Resuelta.

### HU-55 Regla de servidor del cierre
- Prioridad: Must · SP: 2 · Sprint: 2 · EDT: 3.3
- Depende de: HU-54, HU-49
- Historia: Como **personal de mantenimiento**, quiero que el servidor exija la foto de cierre y registre quién cerró, para que la regla no dependa de la interfaz.
- Flujo:
  - Acción `resolveIncident(incidentId, photoKey, note)`: `requireUser("maintenance")`; verifica estado `in_progress` y que `photoKey` exista; en una transacción inserta la foto (`kind = "closure"`), guarda `closure_note` en `maintenance_tasks` y aplica la transición a `resolved` con su evento.
- Criterios de aceptación:
  - Dado una llamada sin foto, cuando se ejecuta, entonces falla y la incidencia no cambia.
  - Dado una llamada válida, cuando se ejecuta, entonces existen la foto de cierre, la nota, el actor y el evento.

### HU-56 Mostrar el cierre al estudiante
- Prioridad: Must · SP: 1 · Sprint: 2 · EDT: 3.3
- Depende de: HU-55, HU-23
- Historia: Como **estudiante**, quiero ver en mi línea de tiempo que mi reporte fue resuelto y con qué evidencia, para confirmar que el problema se atendió.
- Interfaz:
  - El evento Resuelto muestra la nota y la miniatura de la foto de cierre (URL firmada).
- Criterios de aceptación:
  - Dado un reporte resuelto, cuando abro el detalle, entonces veo el evento Resuelto con la foto de cierre.

### HU-57 Reabrir una incidencia resuelta
- Prioridad: Should · SP: 2 · Sprint: 3 · EDT: 3.3
- Depende de: HU-55
- Historia: Como **personal de mantenimiento**, quiero reabrir una incidencia resuelta que persiste, para no perder los casos mal cerrados.
- Flujo:
  - Acción `reopenIncident(incidentId, note)` con la transición resolved → reopened, nota obligatoria y evento `reopened`; la incidencia vuelve a la bandeja con su prioridad.
- Criterios de aceptación:
  - Dado una incidencia resuelta, cuando la reabro con una nota, entonces aparece de nuevo en la bandeja como Reabierta.
  - Dado una incidencia no resuelta, cuando intento reabrirla, entonces falla.

### HU-58 Contar las reaperturas para el indicador
- Prioridad: Should · SP: 1 · Sprint: 3 · EDT: 3.3
- Depende de: HU-57
- Historia: Como **personal de mantenimiento**, quiero que cada reapertura quede contada, para medir la calidad del cierre.
- Datos y contratos:
  - Vista `reopen_stats`: reaperturas / incidencias resueltas elegibles, por edificio y período; se alimenta de los eventos `reopened`.
- Criterios de aceptación:
  - Dado dos reaperturas sobre diez cierres, cuando consulto la vista, entonces devuelve 20 %.

## E5 · Priorización y duplicados

### HU-59 Tabla de reglas de impacto y urgencia
- Prioridad: Must · SP: 2 · Sprint: 2 · EDT: 3.4
- Depende de: HU-103
- Historia: Como **personal de mantenimiento**, quiero las reglas de impacto y urgencia en una tabla configurable, para ajustar el criterio sin cambiar el código.
- Datos y contratos:
  - `priority_rules (id, kind[impact|urgency], key, value)`: impacto por categoría (p. ej. C1 = alto, C3 = alto, C2 = medio, C4 = medio, C5 = alto, C6 = bajo, C7 = medio) y por tipo de espacio (aula/baño = alto, pasillo = medio, bodega = bajo); urgencia por riesgo declarado y antigüedad.
  - Los valores iniciales son supuestos de diseño del equipo.
- Criterios de aceptación:
  - Dado la tabla sembrada, cuando consulto el impacto de C1, entonces devuelve "alto".

### HU-60 Función pura de cálculo de prioridad
- Prioridad: Must · SP: 3 · Sprint: 2 · EDT: 3.4
- Depende de: HU-59
- Historia: Como **personal de mantenimiento**, quiero una función que calcule P1–P4 con la matriz impacto × urgencia, para partir de un criterio transparente.
- Flujo:
  - `computePriority({ category, locationType, hasRisk, ageHours })` en `lib/domain/priority.ts` con pruebas unitarias.
  - Matriz: Alto×Alta = P1; Alto×Media = P2; Alto×Baja = P3; Medio×Alta = P2; Medio×Media = P3; Medio×Baja = P4; Bajo×Alta = P3; Bajo×Media y Bajo×Baja = P4.
  - Devuelve `{ priority, reason }` donde `reason` lista los factores aplicados.
- Criterios de aceptación:
  - Dado impacto alto y urgencia alta, cuando se calcula, entonces devuelve P1.
  - Dado cualquier combinación de la matriz, cuando se calcula, entonces coincide con la tabla del documento de proyecto (prueba unitaria sobre las nueve celdas).

### HU-61 Regla de seguridad: riesgo implica P1
- Prioridad: Must · SP: 1 · Sprint: 2 · EDT: 3.4
- Depende de: HU-60, HU-18
- Historia: Como **personal de mantenimiento**, quiero que toda incidencia con riesgo para las personas sea P1, para atender primero lo que pone en peligro.
- Criterios de aceptación:
  - Dado `has_risk = true` y cualquier otra combinación, cuando se calcula, entonces el resultado es P1 y la justificación lo indica.

### HU-63 Guardar y mostrar la prioridad sugerida
- Prioridad: Must · SP: 2 · Sprint: 2 · EDT: 3.4
- Depende de: HU-61, HU-19
- Historia: Como **personal de mantenimiento**, quiero que la prioridad sugerida se calcule al crear la incidencia y se guarde con su justificación, para tener un punto de partida en la bandeja.
- Flujo:
  - Al terminar `createIncident`, en la misma acción de servidor, llama a `computePriority` y guarda `suggested_priority` y `suggested_priority_reason` (no sobrescribe `confirmed_priority`).
  - Se registra el evento `priority_suggested`.
- Criterios de aceptación:
  - Dado una incidencia nueva con riesgo, cuando se crea, entonces `suggested_priority = P1` y existe la justificación.

### HU-64 Selector para confirmar o ajustar la prioridad
- Prioridad: Must · SP: 2 · Sprint: 2 · EDT: 3.4
- Depende de: HU-48, HU-63
- Historia: Como **personal de mantenimiento**, quiero confirmar la sugerida o elegir otra prioridad, para que la decisión final sea humana.
- Interfaz:
  - En M2, control de cuatro botones P1–P4 con la sugerida marcada; si elijo una distinta, aparece un campo obligatorio "Motivo del ajuste".
- Criterios de aceptación:
  - Dado que elijo una prioridad distinta de la sugerida, cuando pulso Confirmar sin motivo, entonces el sistema pide el motivo.

### HU-65 Guardar la prioridad confirmada sin sobrescribir la sugerida
- Prioridad: Must · SP: 2 · Sprint: 2 · EDT: 3.4
- Depende de: HU-64, HU-50
- Historia: Como **personal de mantenimiento**, quiero que la prioridad confirmada se guarde aparte, con su evento, para medir la coincidencia entre sugerencia y decisión.
- Flujo:
  - Acción `confirmPriority(incidentId, priority, reason)`: `requireUser("maintenance")`; exige `reason` si difiere de la sugerida; actualiza `confirmed_priority`, deja intacto `suggested_priority` e inserta el evento `priority_confirmed` con el motivo, en una transacción.
- Criterios de aceptación:
  - Dado una prioridad sugerida P3 y una confirmada P1, cuando confirmo con motivo, entonces ambas columnas coexisten y existe un evento con el motivo.
  - Dado una confirmada distinta de la sugerida sin motivo, cuando confirmo, entonces la acción lo rechaza.

### HU-66 Consulta de posibles duplicados
- Prioridad: Should · SP: 2 · Sprint: 3 · EDT: 3.5
- Depende de: HU-19
- Historia: Como **estudiante**, quiero una consulta que encuentre incidencias abiertas de la misma categoría y ubicación en las últimas 72 horas, para advertir antes de duplicar.
- Datos y contratos:
  - Función `findDuplicates(locationId, category)` en `lib/queries/incidents.ts` que devuelve incidencias con `status` en (received, validated, assigned, in_progress, reopened) y `created_at ≥ now() − 72 h`. Sin comparación de imágenes.
- Criterios de aceptación:
  - Dado una incidencia C2 abierta en el espacio X hace 10 h, cuando consulto C2 + espacio X, entonces la devuelve.
  - Dado una incidencia resuelta, cuando consulto, entonces no se devuelve.

### HU-67 Aviso "¿Es el mismo problema?" al enviar
- Prioridad: Should · SP: 2 · Sprint: 3 · EDT: 3.5
- Depende de: HU-66, HU-19
- Historia: Como **estudiante**, quiero ser advertido si ya existe un reporte parecido antes de enviar, para evitar reportes repetidos.
- Interfaz:
  - Diálogo antes del envío con la tarjeta de la incidencia existente y los botones "Es el mismo" (cancela el envío y lleva a su seguimiento) y "Es otro problema" (envía).
- Criterios de aceptación:
  - Dado un posible duplicado, cuando pulso Enviar, entonces aparece el diálogo.
  - Dado que elijo "Es otro problema", cuando continúo, entonces el reporte se crea con normalidad.

### HU-68 Vincular un duplicado a la original
- Prioridad: Should · SP: 2 · Sprint: 3 · EDT: 3.5
- Depende de: HU-53, HU-66
- Historia: Como **personal de mantenimiento**, quiero ver las posibles duplicadas al revisar una incidencia y vincularlas a la original, para consolidar el trabajo.
- Interfaz:
  - En M2, sección "Posibles duplicados" con la consulta `find_duplicates` y la acción "Marcar como duplicado de…".
- Criterios de aceptación:
  - Dado una incidencia con una posible duplicada, cuando la marco como duplicado, entonces su estado pasa a Duplicado y `duplicate_of` apunta a la original.

## E6 · Analítica y resultados

### HU-69 Tiempos objetivo por prioridad
- Prioridad: Must · SP: 2 · Sprint: 3 · EDT: 5.1
- Depende de: HU-103
- Historia: Como **autoridad universitaria**, quiero una tabla de tiempos objetivo de resolución por prioridad, para calcular qué se resolvió en plazo.
- Datos y contratos:
  - `sla_targets (priority PK, hours)` con P1 = 24, P2 = 72, P3 = 168, P4 = 336. Valores iniciales de diseño del equipo, configurables.
  - Función `is_on_time(incident)` = `resolved_at − created_at ≤ hours` según la prioridad efectiva.
- Criterios de aceptación:
  - Dado una incidencia P1 resuelta en 30 h, cuando evalúo `is_on_time`, entonces devuelve `false`.

### HU-70 Vistas SQL de los indicadores
- Prioridad: Must · SP: 3 · Sprint: 3 · EDT: 5.1
- Depende de: HU-69, HU-58
- Historia: Como **autoridad universitaria**, quiero vistas SQL con los indicadores del dashboard, para que las cifras salgan de una sola definición.
- Datos y contratos:
  - Vista `kpi_summary(period_start, period_end, category, building)` con: reportes del período; % resuelto en plazo; mediana del tiempo hasta resolución (excluye abiertos, Duplicado y Cancelado); tiempo mediano hasta asignación; reincidencia (ubicaciones con repetición / ubicaciones con incidencias).
  - Todas las vistas incluyen `is_synthetic` para poder filtrar y rotular.
- Criterios de aceptación:
  - Dado datos de prueba con valores conocidos, cuando consulto la vista, entonces los indicadores coinciden con el cálculo manual.
  - Dado incidencias Duplicado, cuando se calcula el tiempo hasta resolución, entonces no se incluyen.

### HU-71 Tarjetas de indicadores
- Prioridad: Must · SP: 2 · Sprint: 3 · EDT: 5.1
- Depende de: HU-70, HU-109
- Historia: Como **autoridad universitaria**, quiero ver cuatro tarjetas con los indicadores clave, para entender el estado en menos de un minuto.
- Interfaz:
  - Ruta `/autoridad`, pantalla A1: cuatro tarjetas (reportes, % resuelto en plazo, tiempo mediano de resolución, reincidencia) con su definición en un tooltip. Escritorio primero.
- Criterios de aceptación:
  - Dado datos cargados, cuando abro el dashboard, entonces veo las cuatro tarjetas con valores coherentes con la vista.

### HU-72 Gráfico de tendencia semanal
- Prioridad: Must · SP: 2 · Sprint: 3 · EDT: 5.1
- Depende de: HU-70
- Historia: Como **autoridad universitaria**, quiero ver cuántos reportes entran cada semana, para identificar cambios de volumen.
- Interfaz:
  - Gráfico de líneas (Recharts) de reportes por semana con comparación al período anterior.
- Criterios de aceptación:
  - Dado 8 semanas de datos, cuando abro el dashboard, entonces el gráfico muestra 8 puntos.

### HU-73 Ranking por edificio
- Prioridad: Must · SP: 2 · Sprint: 3 · EDT: 5.1
- Depende de: HU-70
- Historia: Como **autoridad universitaria**, quiero ver el ranking de edificios por incidencias, para priorizar inspecciones.
- Interfaz:
  - Gráfico de barras horizontales por edificio, con un conteo y, al pasar el cursor, el tiempo mediano.
  - (v0.7) Debajo, "Ver los datos en tabla": agrupada por edificio (de mayor a menor) con su subtotal y sus categorías, resueltas, cumplimiento de plazo y una fila de total.
- Criterios de aceptación:
  - Dado incidencias en cinco edificios, cuando abro el dashboard, entonces las barras están ordenadas de mayor a menor.
  - Dado la tabla abierta, entonces su total coincide con las tarjetas de reportes y de resuelto en plazo.

### HU-74 Distribución por categoría con su ODS
- Prioridad: Must · SP: 2 · Sprint: 3 · EDT: 5.1
- Depende de: HU-70, HU-81
- Historia: Como **autoridad universitaria**, quiero ver la distribución por categoría y el ODS asociado, para relacionar los reportes con los objetivos.
- Interfaz:
  - Gráfico de barras o dona por categoría con la etiqueta de ODS de cada una.
- Criterios de aceptación:
  - Dado datos cargados, cuando abro el dashboard, entonces la suma de las categorías coincide con el total de reportes.

### HU-75 Filtros del dashboard
- Prioridad: Must · SP: 3 · Sprint: 3 · EDT: 5.1
- Depende de: HU-71, HU-72, HU-73, HU-74
- Historia: Como **autoridad universitaria**, quiero filtrar por período, categoría y edificio, para acotar el análisis.
- Interfaz:
  - Barra de filtros que actualiza tarjetas y gráficos juntos; el estado se guarda en la URL.
- Criterios de aceptación:
  - Dado el filtro categoría C2, cuando lo aplico, entonces tarjetas y gráficos se recalculan para esa categoría.

### HU-76 Rótulo permanente de datos sintéticos
- Prioridad: Must · SP: 1 · Sprint: 3 · EDT: 5.1
- Depende de: HU-71
- Historia: Como **autoridad universitaria**, quiero un banner permanente cuando se muestren datos sintéticos, para no confundir cifras ilustrativas con reales.
- Interfaz:
  - Rótulo discreto "Incluye datos de ejemplo (sintéticos)" visible en el dashboard y el mapa cuando existan filas con `is_synthetic = true`; no tiene botón para ocultarlo y desaparece solo cuando ya no quedan datos de ejemplo.
- Criterios de aceptación:
  - Dado datos sintéticos en pantalla, cuando recargo, entonces el banner sigue visible.

### HU-81 Correspondencia categoría → ODS
- Prioridad: Should · SP: 1 · Sprint: 3 · EDT: 5.3
- Depende de: HU-100
- Historia: Como **autoridad universitaria**, quiero una correspondencia única entre categorías y ODS, para reutilizarla en todas las vistas.
- Datos y contratos:
  - Constante `CATEGORY_ODS`: C1 → [6]; C2 → [12]; C3 → [11]; C4 → [15]; C5 → [6, 11]; C6 → []; C7 → [11].
- Criterios de aceptación:
  - Dado la categoría C5, cuando consulto la correspondencia, entonces devuelve los ODS 6 y 11.

### HU-82 Panel de incidencias por ODS
- Prioridad: Should · SP: 2 · Sprint: 3 · EDT: 5.3
- Depende de: HU-81, HU-70
- Historia: Como **autoridad universitaria**, quiero ver conteo y tiempo mediano por ODS, para relacionar la gestión con la sostenibilidad.
- Interfaz:
  - Ruta `/autoridad/ods`, pantalla A3: una tarjeta por ODS (6, 11, 12, 15) con conteo y tiempo mediano; C5 cuenta para los ODS 6 y 11.
- Criterios de aceptación:
  - Dado datos cargados, cuando abro el panel, entonces el conteo del ODS 6 es C1 + C5.

### HU-83 Mapa del campus con marcadores
- Prioridad: Could · SP: 3 · Sprint: 3 · EDT: 5.3
- Depende de: HU-88, HU-108
- Historia: Como **autoridad universitaria**, quiero un mapa del campus con un marcador por edificio, para ubicar los edificios de un vistazo.
- Interfaz:
  - (v0.6, 8 dic 2026) Mapa SVG de vista fija: las teselas de OpenStreetMap van de fondo (`tile.openstreetmap.org`, sin dependencia nueva) y los marcadores se colocan con la latitud y longitud de `campus_locations` (proyección Web Mercator en `lib/domain/campus-map.ts`). Se muestra siempre "© OpenStreetMap contributors" con enlace. Los edificios sin coordenadas no se dibujan: se listan bajo el mapa, siguen siendo seleccionables y no rompen la página. Sustituye al plano con posiciones en un JSON (`campus-layout.json`, eliminado).
  - (v0.7, 9 dic 2026) El mapa ocupa toda la pantalla con las teselas atenuadas. Cada marcador muestra la foto real del caso más urgente del edificio (o el número, si no hay foto) y un nombre corto. Los marcadores muy juntos se separan. A la izquierda, un panel con abiertas, críticas, fuera de plazo y los edificios ordenados por urgencia. Sin zoom ni arrastre.
- Criterios de aceptación:
  - Dado el catálogo con N edificios con coordenadas, cuando se muestra el mapa, entonces hay N marcadores etiquetados; y los edificios sin coordenadas aparecen en "Sin ubicación en el mapa".

### HU-84 Color y tamaño por carga abierta
- Prioridad: Could · SP: 2 · Sprint: 3 · EDT: 5.3
- Depende de: HU-83, HU-70
- Historia: Como **autoridad universitaria**, quiero que cada marcador refleje la carga abierta del edificio, para identificar dónde se concentra el trabajo.
- Interfaz:
  - (v0.7) El número de abiertas va escrito en el marcador junto a la prioridad más alta (`P1 · 4`), que además le da el color, con leyenda en texto. El tamaño ya no representa la carga.
- Criterios de aceptación:
  - Dado un edificio con una incidencia P1 abierta, cuando se muestra el plano, entonces su marcador usa el color de P1.

### HU-85 Detalle al seleccionar un edificio
- Prioridad: Could · SP: 2 · Sprint: 3 · EDT: 5.3
- Depende de: HU-84
- Historia: Como **autoridad universitaria**, quiero ver las incidencias abiertas de un edificio, con su foto, al tocarlo, para pasar de la vista general al detalle.
- Interfaz:
  - Ruta `/autoridad/mapa`, pantalla A4: el panel muestra una tarjeta por incidencia abierta (foto, prioridad, categoría, piso, antigüedad y "Fuera de plazo"), con filtro por categoría. Al tocar una tarjeta se abre la foto en grande con lugar, código y estado. Los casos de ejemplo sin foto real dicen "Sin foto real".
- Criterios de aceptación:
  - Dado un edificio seleccionado, cuando se abre el panel, entonces hay tantas tarjetas como indica su marcador.
  - Dado un filtro de categoría, entonces solo salen los casos de esa categoría.
  - Dada la autoridad, entonces la página no incluye quién reportó ni la descripción.

### HU-86 Exportar la tabla filtrada a CSV
- Prioridad: Could · SP: 2 · Sprint: 3 · EDT: 5.1
- Depende de: HU-75
- Historia: Como **autoridad universitaria**, quiero exportar la tabla con los filtros aplicados, para trabajar los datos fuera de la plataforma.
- Flujo:
  - Botón "Exportar CSV" que descarga las filas del ranking o de la lista filtrada, con la columna `is_synthetic`.
- Criterios de aceptación:
  - Dado el filtro categoría C1, cuando exporto, entonces el CSV contiene solo filas C1 y la columna `is_synthetic`.

## E7 · Datos y modo demostración

### HU-87 Formato y plantilla del CSV de ubicaciones
- Prioridad: Must · SP: 1 · Sprint: 1 · EDT: 2.1
- Depende de: HU-100
- Historia: Como **equipo de desarrollo**, quiero una plantilla de CSV para que el equipo levante la distribución del campus, para recibir los datos en un formato que se importe sin retoques.
- Datos y contratos:
  - Columnas: `edificio`, `piso`, `espacio`, `tipo` (aula|baño|pasillo|laboratorio|oficina|área_verde|otro), `lat`, `lng` (solo en la fila del edificio, opcionales).
  - Archivo de ejemplo `data/campus_locations.sample.csv` con tres edificios.
- Criterios de aceptación:
  - Dado la plantilla, cuando el equipo la completa, entonces puede importarse sin cambiar los encabezados.

### HU-88 Importación idempotente del catálogo
- Prioridad: Must · SP: 3 · Sprint: 1 · EDT: 2.1
- Depende de: HU-87
- Historia: Como **equipo de desarrollo**, quiero un script que importe el CSV a `campus_locations` con su jerarquía, para tener edificios, pisos y espacios reales.
- Flujo:
  - `scripts/import-locations.ts <archivo>` crea los nodos `building → floor → space` y reutiliza los existentes por `(parent_id, name)`.
  - Informa cuántos nodos creó y cuántos ya existían.
- Criterios de aceptación:
  - Dado el CSV de ejemplo, cuando lo importo dos veces, entonces la segunda vez crea cero nodos.
  - Dado una fila con tipo inválido, cuando importo, entonces se informa la fila y no se importa.

### HU-89 Catálogo provisional (edificios reales, espacios genéricos)
- Prioridad: Must · SP: 1 · Sprint: 1 · EDT: 2.1
- Depende de: HU-88
- Historia: Como **equipo de desarrollo**, quiero un catálogo provisional de edificios genéricos, para no bloquear el desarrollo mientras el equipo termina el levantamiento.
- Datos y contratos:
  - `data/campus_locations.utp.csv` con los 7 edificios reales de la UTP elegidos para la demostración (`docs/campus-utp.md`), sus pisos oficiales y espacios genéricos de cada tipo, sin coordenadas; se reemplaza al llegar el CSV definitivo.
- Criterios de aceptación:
  - Dado el archivo del catálogo, cuando lo importo, entonces el selector de ubicación funciona de extremo a extremo.

### HU-91 Escribir las incidencias de ejemplo
- Prioridad: Must · SP: 3 · Sprint: 2 · EDT: 2.3
- Depende de: HU-89, HU-101
- Historia: Como **equipo de desarrollo**, quiero un script con unas 30 incidencias de ejemplo escritas a mano, para alimentar el dashboard sin un generador estadístico.
- Flujo:
  - `db/seed/demo-incidents.ts` (datos escritos a mano en un arreglo tipado) inserta unas 30 incidencias con `is_synthetic = true`, más 14 con fotos reales de `smoke/` (HU-119) y lugar sintético: las siete categorías, al menos 4 edificios del catálogo y fechas relativas a la carga, repartidas en las últimas 4 semanas.
  - Incluye 2–3 ubicaciones con casos repetidos (misma ubicación y categoría), 1 incidencia con riesgo (P1) y 1 duplicada.
- Criterios de aceptación:
  - Dado una base limpia con el catálogo, cuando ejecuto el script, entonces existen unas 30 incidencias con `is_synthetic = true` que cubren las siete categorías.
  - Dado que lo ejecuto dos veces, cuando termina, entonces no hay filas duplicadas (idempotente).
- Fuera de alcance:
  - Generación aleatoria, semilla, distribuciones estadísticas y análisis de sensibilidad.

### HU-92 Eventos coherentes de las incidencias de ejemplo
- Prioridad: Must · SP: 3 · Sprint: 2 · EDT: 2.3
- Depende de: HU-91, HU-49
- Historia: Como **equipo de desarrollo**, quiero que cada incidencia de ejemplo tenga sus eventos en orden y con fechas coherentes, para que el dashboard calcule tiempos y estados reales.
- Flujo:
  - Para cada incidencia de ejemplo se escriben sus eventos en `incident_events` respetando la máquina de estados (recibida → validada → asignada → en atención → resuelta, más reabierta, duplicada y cancelada).
  - Los tiempos de asignación y resolución se inventan con valores variados; 3–4 incidencias quedan abiertas con antigüedades distintas y las resueltas llevan evidencia de cierre.
- Criterios de aceptación:
  - Dado cada incidencia de ejemplo, cuando reviso sus eventos, entonces cada transición está permitida y las fechas son crecientes.
  - Dado el conjunto, cuando agrupo por estado, entonces aparece al menos una incidencia en cada uno de los ocho estados.
- Fuera de alcance:
  - Distribución log-normal y ajuste a medianas objetivo.

### HU-93 Cargar los datos de ejemplo a la base
- Prioridad: Must · SP: 2 · Sprint: 2 · EDT: 2.3
- Depende de: HU-92, HU-06
- Historia: Como **equipo de desarrollo**, quiero un comando que cargue el conjunto de ejemplo, para alimentar el dashboard en cualquier entorno.
- Flujo:
  - `npm run seed:demo` ejecuta el script con `DATABASE_URL`; antes elimina solo las filas con `is_synthetic = true`.
- Criterios de aceptación:
  - Dado la carga, cuando termina, entonces existen unas 30 incidencias de ejemplo con sus eventos.
  - Dado que repito la carga, cuando termina, entonces el total sigue igual y no se tocaron filas reales.

### HU-94 Cuentas precargadas por rol
- Prioridad: Must · SP: 2 · Sprint: 3 · EDT: 6.3
- Depende de: HU-04
- Historia: Como **equipo de desarrollo**, quiero cuentas iniciales por cada rol, para empezar a usar el sistema sin improvisar.
- Flujo:
  - (v0.6) `scripts/demo/seed-users.ts` crea `estudiante.uno@` y `estudiante.dos@` (estudiantes), `mantenimiento.demo@` (mantenimiento) e `autoridad.demo@utp.ac.pa` (autoridad), con su rol y una misma contraseña inicial si no existen, y `datos.ejemplo@utp.ac.pa`, dueña de las incidencias de ejemplo, con una contraseña al azar que nadie conoce. Definidas en `lib/accounts.ts`.
- Criterios de aceptación:
  - Dado el script, cuando lo ejecuto dos veces, entonces existen cinco cuentas, cada una con su rol, y ninguna entra sin contraseña.

### HU-95 Acceso rápido del estudiante solo en demostración — RETIRADA el 8 dic 2026
> No se implementa: producción real exige que todos entren con correo y contraseña. Se elimina el proveedor `demo` de `lib/auth.ts`, el botón y la variable `NEXT_PUBLIC_DEMO_MODE`.
- Prioridad: Must · SP: 2 · Sprint: 3 · EDT: 6.3
- Depende de: HU-94, HU-01
- Historia: Como **equipo de desarrollo**, quiero un acceso rápido de estudiante en la pantalla de acceso, para empezar la presentación en segundos sin exponer los roles internos.
- Interfaz:
  - Un botón "Entrar como estudiante" en A0, visible solo si `NEXT_PUBLIC_DEMO_MODE = true`.
  - Mantenimiento y autoridad no aparecen en el login: entran con correo y contraseña.
- Criterios de aceptación:
  - Dado el entorno de demostración, cuando abro `/login`, entonces veo solo el botón de estudiante y ninguna mención a mantenimiento ni a autoridad.
  - Dado el entorno de demostración, cuando se pide al servidor un acceso sin contraseña para mantenimiento o autoridad, entonces se rechaza.
  - Dado cualquier otro entorno, cuando abro `/login`, entonces el botón no aparece.

### HU-96 Comando de restablecimiento
- Prioridad: Must · SP: 3 · Sprint: 3 · EDT: 6.3
- Depende de: HU-93, HU-94
- Historia: Como **equipo de desarrollo**, quiero un comando que devuelva los datos de demostración a un estado conocido, para repetir la demostración las veces que haga falta.
- Flujo:
  - `npm run demo:reset` elimina las incidencias creadas durante el ensayo (`is_synthetic = false` y sus fotos), recarga el conjunto de ejemplo; debe terminar en menos de un minuto.
- Criterios de aceptación:
  - Dado un ensayo con incidencias creadas, cuando ejecuto el comando, entonces el estado vuelve al conocido en menos de 60 s.

### HU-97 Indicador de entorno de demostración — RETIRADA el 8 dic 2026
> No se implementa: producción no se presenta como demostración. Lo único que queda es el rótulo discreto de datos de ejemplo (HU-92), que depende de los datos.
- Prioridad: Must · SP: 1 · Sprint: 3 · EDT: 6.3
- Depende de: HU-109
- Historia: Como **equipo de desarrollo**, quiero un indicador visible de que el entorno es de demostración, para no confundirlo con un sistema real.
- Interfaz:
  - Cinta superior "Entorno de demostración" en todas las pantallas cuando `NEXT_PUBLIC_DEMO_MODE = true`.
- Criterios de aceptación:
  - Dado el entorno de demostración, cuando abro cualquier pantalla, entonces la cinta es visible.

### HU-98 Importar las fotografías reales
- Prioridad: Should · SP: 2 · Sprint: 2 · EDT: 2.2
- Depende de: HU-37, HU-08
- Historia: Como **equipo de desarrollo**, quiero importar las fotografías reales de referencia al almacenamiento privado, para crear incidencias reales para la demostración.
- Flujo:
  - Script que sube las imágenes del manifiesto al bucket de Railway y conserva etiqueta y origen en una tabla `reference_photos`.
- Criterios de aceptación:
  - Dado el manifiesto, cuando importo, entonces cada imagen está en el bucket con su etiqueta y su origen.

### HU-99 Eliminar los metadatos de ubicación
- Prioridad: Should · SP: 1 · Sprint: 2 · EDT: 2.2
- Depende de: HU-98
- Historia: Como **equipo de desarrollo**, quiero que se eliminen los metadatos EXIF antes de guardar las fotos, para proteger la privacidad.
- Criterios de aceptación:
  - Dado una foto con coordenadas en el EXIF, cuando se importa, entonces la imagen guardada no contiene EXIF.

## E8 · Plataforma y calidad

### HU-100 Migración: usuarios y catálogo de ubicaciones
- Prioridad: Must · SP: 3 · Sprint: 1 · EDT: 7.2
- Depende de: HU-104
- Historia: Como **equipo de desarrollo**, quiero crear las tablas `users` y `campus_locations` con migraciones versionadas, para tener una base reproducible.
- Flujo:
  - Esquema en `db/schema.ts` (Drizzle ORM); migraciones generadas con `drizzle-kit generate` en `db/migrations/` y aplicadas con `npm run db:migrate`.
- Datos y contratos:
  - `users (id uuid PK, email unique, password_hash, full_name, role text check in (student, maintenance, authority, admin) default 'student', created_at)`.
  - `campus_locations (id uuid PK, parent_id uuid FK → campus_locations, level text check in (building, floor, space), name, type, lat, lng, sort_order, unique(parent_id, name))`.
- Criterios de aceptación:
  - Dado una base vacía de Railway, cuando ejecuto `npm run db:migrate`, entonces las tablas existen con sus restricciones.
  - Dado que repito las migraciones en otra base limpia, cuando termina, entonces el esquema es idéntico.

### HU-101 Migración: incidencias y fotos
- Prioridad: Must · SP: 3 · Sprint: 1 · EDT: 7.2
- Depende de: HU-100
- Historia: Como **equipo de desarrollo**, quiero crear `incidents` e `incident_photos`, para guardar los reportes.
- Datos y contratos:
  - `incidents (id uuid PK, code text unique, client_request_id uuid unique, reporter_id FK users, category text check in (C1..C7), category_suggested, category_corrected bool, description text check (length ≤ 280), location_id FK campus_locations, status text check in (received, validated, assigned, in_progress, resolved, reopened, duplicate, cancelled), has_risk bool, suggested_priority text, suggested_priority_reason text, confirmed_priority text, duplicate_of uuid FK incidents, is_synthetic bool default false, created_at, updated_at, resolved_at)`.
  - `incident_photos (id, incident_id FK, storage_key, kind check in (report, closure), created_at)`.
- Criterios de aceptación:
  - Dado la migración aplicada, cuando inserto una categoría "X9", entonces la base la rechaza.
  - Dado una incidencia, cuando consulto su `is_synthetic`, entonces el valor por defecto es `false`.

### HU-102 Migración: eventos, tareas y predicciones de IA
- Prioridad: Must · SP: 3 · Sprint: 1 · EDT: 7.2
- Depende de: HU-101
- Historia: Como **equipo de desarrollo**, quiero crear `incident_events`, `maintenance_tasks` y `ai_predictions`, para conservar el historial y la trazabilidad de la IA.
- Datos y contratos:
  - `incident_events (id, incident_id FK, actor_id FK, type, from_status, to_status, note, payload jsonb, created_at)`; un trigger BEFORE UPDATE/DELETE lanza excepción (solo inserciones).
  - `maintenance_tasks (id, incident_id FK, assignee_label, assignee_id nullable FK users, planned_for, started_at, resolved_at, closure_note)`.
  - `ai_predictions (id, incident_id FK, model, model_version, category, description, needs_review bool, reason, latency_ms, input_tokens, output_tokens, cost_usd numeric, raw jsonb, created_at)`.
  - `app_config (key text PK, value jsonb)` para el interruptor de IA y los parámetros.
- Criterios de aceptación:
  - Dado un evento existente, cuando intento actualizarlo o eliminarlo, entonces el trigger lo impide.

### HU-103 Índices y semillas de configuración
- Prioridad: Must · SP: 2 · Sprint: 1 · EDT: 7.2
- Depende de: HU-102
- Historia: Como **equipo de desarrollo**, quiero tener índices y configuración inicial, para consultar rápido y arrancar con valores por defecto.
- Datos y contratos:
  - Índices: `incidents(status, created_at)`, `incidents(location_id, category, created_at)`, `incident_events(incident_id, created_at)`, `campus_locations(parent_id)`.
  - Semillas en `app_config`: `ai_enabled = true`, `ai_rate_limit_per_hour = 10`, `ai_budget_usd = 5`.
- Criterios de aceptación:
  - Dado la base con 200 incidencias, cuando ejecuto `EXPLAIN` sobre la bandeja, entonces usa el índice por estado y fecha.

### HU-104 Repositorio y proyecto base
- Prioridad: Must · SP: 2 · Sprint: 1 · EDT: 7.1
- Depende de: —
- Historia: Como **equipo de desarrollo**, quiero un repositorio con el proyecto Next.js + TypeScript inicial y un README, para empezar a construir sobre una base común.
- Flujo:
  - `create-next-app` con TypeScript, App Router y Tailwind CSS; ESLint y Prettier.
  - README con requisitos, variables de entorno (`.env.example`) y comandos para levantar el entorno local.
- Criterios de aceptación:
  - Dado un clon limpio, cuando sigo el README, entonces la aplicación abre en `localhost` con la pantalla inicial.

### HU-105 Despliegue continuo en Railway
- Prioridad: Must · SP: 2 · Sprint: 1 · EDT: 7.1
- Depende de: HU-104
- Historia: Como **equipo de desarrollo**, quiero que cada push a la rama principal se despliegue solo en Railway, para tener una URL pública siempre actualizada.
- Flujo:
  - Proyecto de Railway con tres recursos: servicio `web` (este repositorio), `Postgres` y un bucket.
  - El servicio `web` se conecta a GitHub; `main` despliega. Comando previo al despliegue: `npm run db:migrate`. Inicio: `npm run start`.
  - Dominio público generado por Railway (`*.up.railway.app`).
- Criterios de aceptación:
  - Dado un push a `main`, cuando termina el despliegue, entonces la URL pública refleja el cambio y las migraciones están aplicadas.
  - Dado la URL pública, cuando la abro desde un celular, entonces carga.

### HU-106 Variables de entorno en Railway
- Prioridad: Must · SP: 1 · Sprint: 1 · EDT: 7.1
- Depende de: HU-105
- Historia: Como **equipo de desarrollo**, quiero configurar las variables de entorno fuera del repositorio, para no exponer secretos.
- Datos y contratos:
  - Solo servidor: `DATABASE_URL` (referencia a la variable del servicio Postgres), `AUTH_SECRET`, `OPENAI_API_KEY`, `AWS_ENDPOINT_URL`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_S3_BUCKET_NAME`, `AWS_DEFAULT_REGION` (inyectadas desde el bucket).
  - Cliente: ninguna (v0.6: se retiró `NEXT_PUBLIC_DEMO_MODE`).
  - `.env.example` en el repositorio con los nombres y sin valores; `.env.local` ignorado por Git.
- Criterios de aceptación:
  - Dado el repositorio, cuando busco las claves de servidor, entonces no aparecen en el código ni en el historial.
  - Dado el bundle del navegador, cuando lo inspecciono, entonces no contiene `OPENAI_API_KEY` ni `AUTH_SECRET`.

### HU-107 Tokens de diseño
- Prioridad: Must · SP: 2 · Sprint: 1 · EDT: 6.1
- Depende de: HU-104
- Historia: Como **equipo de desarrollo**, quiero tener los tokens de color, tipografía y espaciado definidos, para construir las pantallas con consistencia.
- Flujo:
  - Pasar los tokens de la Sección 5.3 a variables CSS y a `tailwind.config` (colores de marca, prioridades P1–P4, estados, escala tipográfica con Outfit para títulos e Inter para texto; ver docs/UI-UX.md).
- Criterios de aceptación:
  - Dado la página de pruebas de diseño, cuando se abre, entonces muestra la paleta y la escala tipográfica con los valores del documento.

### HU-108 Componentes base
- Prioridad: Must · SP: 3 · Sprint: 1 · EDT: 6.1
- Depende de: HU-107
- Historia: Como **equipo de desarrollo**, quiero contar con botón, campo, selector, chip, insignias de prioridad y estado, y tarjeta, para ensamblar las pantallas rápido.
- Flujo:
  - Basados en shadcn/ui; insignias `PriorityBadge` (P1–P4) y `StatusBadge` (texto + ícono, nunca solo color).
- Criterios de aceptación:
  - Dado la página de pruebas, cuando se abre, entonces muestra todos los componentes en sus estados normal, deshabilitado y error.

### HU-109 Navegación por rol
- Prioridad: Must · SP: 3 · Sprint: 1 · EDT: 6.1
- Depende de: HU-108, HU-05
- Historia: Como **equipo de desarrollo**, quiero una navegación adaptada a cada rol, para moverme por la aplicación según mi trabajo.
- Interfaz:
  - Barra inferior en móvil (estudiante) y barra lateral en PC (mantenimiento y autoridad), con los ítems del mapa de navegación (Sección 5.2). La del estudiante funciona desde 360 px; las de PC, desde 1024 px.
- Criterios de aceptación:
  - Dado un estudiante, cuando abre la app, entonces ve los ítems "Reportar" y "Mis reportes" y ningún ítem de otro rol.
  - Dado un estudiante a 360 px, o un rol interno a 1024 px, cuando se muestra la navegación, entonces no hay desplazamiento horizontal.

### HU-110 Manifiesto e íconos de la PWA
- Prioridad: Should · SP: 2 · Sprint: 3 · EDT: 6.2
- Depende de: HU-105
- Historia: Como **estudiante**, quiero instalar la aplicación en mi celular, para abrirla como una app nativa.
- Flujo:
  - `manifest.webmanifest` con nombre, colores, `display: standalone` e íconos de 192 y 512 px; metadatos para iOS.
- Criterios de aceptación:
  - Dado Chrome en Android, cuando visito la URL pública, entonces ofrece instalar la aplicación.
  - Dado la app instalada, cuando se abre, entonces no muestra la barra del navegador.
- Fuera de alcance:
  - Modo sin conexión y caché de datos.

### HU-111 Registrar eventos de producto
- Prioridad: Should · SP: 2 · Sprint: 3 · EDT: 6.4
- Depende de: HU-19
- Historia: Como **equipo de desarrollo**, quiero registrar los eventos del flujo de reporte, para medir el tiempo de reporte.
- Datos y contratos:
  - Tabla `product_events (id, session_id, user_role, name, props jsonb, created_at)` con `name` en: `report_started`, `photo_added`, `category_confirmed`, `report_submitted`, `report_failed`, `status_viewed`. No se guardan fotos, textos ni ubicaciones.
- Criterios de aceptación:
  - Dado un reporte completo, cuando lo termino, entonces existen los eventos desde `report_started` hasta `report_submitted` con su marca temporal.

### HU-112 Calcular el tiempo mediano de reporte
- Prioridad: Should · SP: 1 · Sprint: 3 · EDT: 6.4
- Depende de: HU-111
- Historia: Como **equipo de desarrollo**, quiero una consulta que calcule la mediana y el percentil 90 del tiempo de reporte, para comparar con el objetivo de 30 segundos.
- Datos y contratos:
  - Vista SQL que une `report_started` y `report_submitted` por `session_id` y calcula `percentile_cont(0.5)` y `percentile_cont(0.9)`.
- Criterios de aceptación:
  - Dado diez reportes de prueba, cuando consulto la vista, entonces devuelve la mediana y el p90 en segundos.

### HU-113 Contraste y estado sin depender del color
- Prioridad: Should · SP: 1 · Sprint: 3 · EDT: 6.2
- Depende de: HU-107
- Historia: Como **estudiante**, quiero que el contraste cumpla AA y el estado no dependa solo del color, para poder leer y entender la información.
- Criterios de aceptación:
  - Dado cada par de tokens de texto y fondo, cuando se mide, entonces cumple una relación de contraste mínima de 4,5:1.
  - Dado cualquier insignia de estado o prioridad, cuando se ve en escala de grises, entonces sigue siendo distinguible por su texto o ícono.

### HU-114 Etiquetas y objetivos táctiles
- Prioridad: Should · SP: 2 · Sprint: 3 · EDT: 6.2
- Depende de: HU-108
- Historia: Como **estudiante**, quiero que los formularios tengan etiquetas para lectores de pantalla y botones de al menos 44 px, para usar la app sin barreras innecesarias.
- Criterios de aceptación:
  - Dado cualquier campo de formulario, cuando lo inspecciono, entonces tiene una etiqueta asociada.
  - Dado cualquier botón o chip, cuando mido su área táctil, entonces es de al menos 44 × 44 px.

### HU-115 Lista de verificación del flujo de demostración
- Prioridad: Must · SP: 2 · Sprint: 3 · EDT: 6.4
- Depende de: HU-96
- Historia: Como **equipo de desarrollo**, quiero una lista de verificación paso a paso del flujo de la demostración, para ejecutarlo siempre igual.
- Flujo:
  - Documento `docs/acceptance.md` con los seis pasos del flujo (Sección 10.4 del documento de proyecto), cuentas a usar, resultado esperado en cada pantalla y casillas para registrar fecha, dispositivo y resultado.
- Criterios de aceptación:
  - Dado la lista, cuando la sigue otra persona del equipo, entonces puede ejecutar el flujo sin preguntar nada.

### HU-116 Ejecutar tres veces el flujo completo
- Prioridad: Must · SP: 3 · Sprint: 3 · EDT: 6.4
- Depende de: HU-115, HU-71, HU-54
- Historia: Como **equipo de desarrollo**, quiero ejecutar el flujo tres veces seguidas con un celular real y un navegador de escritorio, para llegar al congelamiento sin fallos conocidos.
- Criterios de aceptación:
  - Dado el entorno desplegado y restablecido, cuando ejecuto el flujo de punta a punta, entonces no hay fallos en tres ejecuciones consecutivas.
  - Dado cada ejecución, cuando termina, entonces su resultado queda registrado en la lista de verificación.

### HU-117 Verificar permisos antes de la presentación
- Prioridad: Must · SP: 1 · Sprint: 3 · EDT: 6.4
- Depende de: HU-09, HU-116
- Historia: Como **equipo de desarrollo**, quiero repetir las pruebas de permisos sobre el entorno final, para asegurar que no se abrió ningún acceso al cambiar el código.
- Criterios de aceptación:
  - Dado el entorno final, cuando ejecuto `npm test` y la lista de rutas de `docs/acceptance.md` con las tres cuentas, entonces todo coincide con la matriz de permisos.

### HU-118 Reglas del agente y plantilla de plan por historia
- Prioridad: Must · SP: 1 · Sprint: 1 · EDT: 7.1
- Depende de: HU-104
- Historia: Como **equipo de desarrollo**, quiero un archivo de reglas para el agente de programación y una plantilla de plan por historia, para aplicar el desarrollo guiado por especificaciones (SDD) y evitar la sobreingeniería.
- Flujo:
  - `CLAUDE.md` en la raíz con las reglas: una historia por sesión; plan antes de código; el menor cambio que cumpla los criterios; sin capas de repositorio o servicio ni dependencias nuevas sin aprobación; restricciones de integridad en la base, lógica pura en `lib/domain/` y permisos en el servidor; no construir nada marcado «Fuera de alcance».
  - `docs/plan-historia.md`: plantilla con archivos a tocar, cambios en la base, criterios a verificar y riesgos.
- Criterios de aceptación:
  - Dado el repositorio, cuando abro una sesión nueva con el agente, entonces las reglas se cargan y la plantilla de plan existe.
  - Dado una historia, cuando pido el plan, entonces lista archivos, cambios de base y criterios, y no incluye código.
- Fuera de alcance:
  - Reglas de estilo de código más allá del formateador del proyecto.

### HU-119 Categoría "Daño en infraestructura" y catálogo real de la UTP
- Prioridad: Must · SP: 5 · Sprint: 3 · EDT: 6.3
- Depende de: HU-15, HU-27, HU-59, HU-81, HU-87, HU-91, HU-102
- Historia: Como **equipo de desarrollo**, quiero una categoría para daños de infraestructura y un catálogo con los edificios reales de la UTP, para que los datos de prueba reales tengan dónde clasificarse y ubicarse.
- Flujo:
  - Categoría C7 "Daño en infraestructura" (grietas, cielo raso, vidrios, puertas, pizarras y mobiliario), con impacto medio y ODS 11. C6 "Otro" sigue siendo la categoría de "no identificado".
  - `data/campus_locations.utp.csv`: edificios y pisos oficiales (`docs/campus-utp.md`); espacios genéricos por tipo. Sin coordenadas hasta tenerlas.
  - `data/photos-utp.csv`: una fila por foto de prueba con categoría y lugar **sintéticos**; las copias en `smoke/` llevan además metadatos incrustados con `exiftool` y la nota "sintético".
- Criterios de aceptación:
  - Dado el formulario, cuando se muestra, entonces hay siete categorías y C7 aparece antes de "Otro".
  - Dado un envío con `C7`, cuando llega al servidor, entonces se guarda; con `C8`, se rechaza.
  - Dado el catálogo nuevo, cuando lo importo dos veces, entonces la segunda no crea nodos.
  - Dado `data/photos-utp.csv`, cuando se valida, entonces cada fila apunta a un lugar existente del catálogo.
- Fuera de alcance:
  - Inferir el lugar de una foto con IA.
  - Inventar códigos de aula oficiales.

### HU-120 Página de inicio pública (v0.6)
- Épica: E8 · Prioridad: Should · SP: 3 · Depende de: HU-01
- Historia: Como **visitante**, quiero una página de inicio que explique el propósito de EcoTrack UTP y cómo el equipo trabajó para cumplir el objetivo de la materia, para entender el proyecto antes de ingresar.
- Criterios:
  - Ruta `/` pública; con sesión, redirige a la pantalla del rol (HU-06). El resto de rutas sigue exigiendo sesión.
  - Usa el escudo de la UTP, explica el propósito sin lenguaje técnico y relaciona el trabajo con las indicaciones del Proyecto Final de Ingeniería Ambiental (problema real, ideas de soluciones previas, datos públicos o propios, resultados, entregables en grupo).
  - No presenta cifras de resultados ambientales; aclara que no es un sitio oficial de la UTP.
  - Dado un celular de 360 px, entonces no hay desplazamiento horizontal.
  - Dado un visitante sin sesión, cuando abre `/`, entonces ve la página y no el login.

### HU-121 Perfil básico (v0.6)
- Épica: E1 · Prioridad: Should · SP: 3 · Depende de: HU-01, HU-06
- Historia: Como **persona con sesión** (cualquier rol), quiero ver y editar lo básico de mi perfil, para cambiar mi foto, mi nombre y mi contraseña sin pedir ayuda.
- Criterios:
  - Ruta `/perfil` para cualquier rol con sesión; sin sesión, redirige a `/login`. Se abre desde "Mi perfil" en el menú de usuario.
  - Muestra foto (o iniciales), nombre, correo y rol; correo y rol son de solo lectura.
  - Foto: se reduce a 512 px y se sube con URL firmada al bucket privado (`avatars/{userId}/…`); la acción valida que la clave sea del propio usuario; la anterior se borra; "Quitar foto" vuelve a las iniciales.
  - Nombre: de 2 a 80 caracteres. Se refleja en el menú sin cerrar sesión.
  - Contraseña: actual + nueva (mínimo 8, distinta de la actual) + confirmación; la actual se verifica en el servidor.
  - Dado un nombre de una letra, entonces "Escribe tu nombre."; dada una actual incorrecta, entonces "La contraseña actual no es correcta."
  - Dado un cambio de contraseña, entonces la anterior ya no entra y **todas** las sesiones de la cuenta caen, también la de quien la cambió: va a `/login?aviso=clave` con "Contraseña actualizada. Entra de nuevo con la nueva." (`users.password_changed_at` frente al `iat` del token; B-27).
  - Dados 5 intentos con la contraseña actual en 15 minutos, entonces el siguiente se rechaza (aun con la clave correcta) con "Demasiados intentos. Prueba de nuevo en N minutos." (B-27).
  - Fuera de alcance: cambiar el correo o el rol, recuperar contraseña, cerrar sesión a mano en otros dispositivos, doble factor.

