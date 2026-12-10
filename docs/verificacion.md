# Estado de verificación por historia (2 dic 2026)

**Importante:** todo se verificó **en local**, con un Postgres temporal, un bucket S3 simulado y un
proveedor de IA simulado, en Brave: estudiante a 360 px (360×780 y 360×640); mantenimiento y autoridad a 1024 y 1280 px. Desde el 8 dic 2026 también se probó el recorrido principal en Railway (ver HU-105, 106); sigue sin probarse en un
celular real ni contra OpenAI. Según `CLAUDE.md`, ninguna historia está "terminada" hasta desplegarla.

- **Navegador**: criterio comprobado de punta a punta.
- **Prueba**: cubierto por `npm test`.
- **Base / script**: comprobado contra Postgres o ejecutando el comando.
- **Código**: implementado, sin comprobación específica de sus criterios.
- **Pendiente**: necesita Railway, claves, fotos o un dispositivo.

| Historias | Estado | Nota |
|---|---|---|
| HU-01, 02, 03, 05 | Navegador | |
| HU-04 | Script | |
| HU-06 | Navegador + prueba | Con el proxy desactivado, `requireUser` rechaza la acción por sí solo |
| HU-07 | Base + código | El trigger rechaza UPDATE y DELETE |
| HU-08 | Producción (9 dic 2026) | Foto con firma vigente: 200; sin firma o con la firma alterada: 403; pasados más de 5 minutos: 403 |
| HU-09 | Prueba | |
| HU-10 | Código · pendiente | Abrir la cámara requiere un celular |
| HU-11, 12, 14, 16, 17, 20, 21, 23 | Navegador | |
| HU-13, 15, 18, 19, 22, 24 | Navegador (flujo) + código | Sin prueba específica de: reinicio de la cascada, estado vacío, fallo a mitad de transacción |
| HU-25, 26 | Código | El catálogo real de la UTP no trae coordenadas |
| HU-27 | Prueba | |
| HU-28 a 36 | Navegador con IA simulada; HU-28 también contra el modelo real (9 dic 2026) | `npm run smoke:run` sobre 16 fotos y 3 llamadas registradas en producción |
| HU-37 | Prueba + script | Banco de 16 fotos (claras, ambiguas y una sin incidencia); `smoke:validate` pasa |
| HU-38, 41 | Script + navegador local (9 dic 2026) | 5 de 5 criterios en `docs/prueba-humo-ia.md` |
| HU-42, 43, 44, 46, 48, 51 a 57 | Navegador | HU-43 sin probar el estado vacío |
| HU-45 | Local: 150–210 ms con 200 abiertas (compilación de producción, 9 dic 2026); desplegado: lista visible a los ~0,3 s con las 15 abiertas reales | **Pendiente** con 200 en el entorno desplegado (no se inflan los datos de producción); ver B-26 por el límite sin paginación |
| HU-47, 49, 50 | Navegador + prueba | |
| HU-58 | Base | |
| HU-59, 60, 61 | Prueba | HU-61 también en navegador |
| HU-63 a 68 | Navegador | |
| HU-69, 70 | Base | Con los datos de ejemplo del 8 dic (25 resueltas): 68,0 % en plazo, mediana 2,75 d; coinciden con el panel |
| HU-71, 72, 76, 83, 86 | Navegador | |
| HU-73, 74, 75, 82, 84, 85 | Revisión visual + código | |
| HU-81 | Prueba | |
| HU-87, 88, 89 | Script + prueba | Importación repetida: 0 nodos nuevos |
| HU-91, 92, 93, 94, 96 | Script + prueba | Restablecimiento en menos de 1 s en local |
| HU-95, 97 | Retiradas (8 dic 2026) | Se eliminó el acceso rápido y la cinta de demostración; ver B-20 |
| HU-98, 99 | Producción (9 dic 2026) | 16 fotos en el bucket con etiqueta y origen, todas descargables; 14 originales tenían metadatos y ninguna de las guardadas los conserva (el caso con coordenadas lo cubre la prueba de EXIF) |
| HU-100, 101, 102 | Base | |
| HU-103 | Base | Con pocas filas Postgres elige lectura secuencial; el índice se usa al forzarlo |
| HU-104 | Script | Clon limpio: `npm ci`, migración y build correctos |
| HU-105, 106 | Navegador en Railway (8 dic 2026) | `https://web-production-87032e5f.up.railway.app`: build con Railpack y Node 22, migraciones en el comando previo, arranque correcto; CORS del bucket aplicado; 168 sitios, 3 cuentas y 44 incidencias cargadas. Estudiante a 360×640: foto al bucket por URL firmada (PUT) y envío (ECO-0045); mantenimiento y autoridad a 1280 px: bandeja con miniaturas, detalle, indicadores, mapa y ODS. Matriz de rutas por cuenta completa y coincide. URL del bucket sin firma, con firma alterada o su listado: 403; la firmada dura 300 s. **IA real (8 dic 2026):** `gpt-6-luna` responde con fotos del bucket por URL firmada (1,5–3,1 s; fotos reales → C7 correcto; imágenes de relleno → C6 con revisión). **Formulario con IA en Railway (8 dic 2026, 360×640):** una foto real de ventana rota → chip "Sugerido por IA" a los 3,8 s, categoría C7 preseleccionada y descripción propuesta; el envío (ECO-0046) guardó `category_suggested = C7`, la fila de `ai_predictions` (515 tokens de entrada, 107 de salida, 0,001157 US$, 3,1 s) y el consumo por hora en `ai_usage`. Con la imagen de relleno (sin incidencia) sale "No logramos identificar el problema", se muestra "Otro" sin confirmar y Enviar queda deshabilitado hasta elegir. **Sin probar:** celular real, la prueba de humo completa de la IA (falta una foto "sin incidencia" real), rendimiento HU-45 con 10 000 filas |
| HU-107, 108 | Código | Página `/diseno` |
| HU-109 | Navegador | |
| HU-110 | Código · pendiente | Instalación en Android |
| HU-111, 112 | Base | |
| HU-113 | Prueba | Contraste AA de los tokens |
| HU-114 | Código | Sin medición |
| HU-115 | Documento | `acceptance.md` |
| HU-116 | **Pendiente** | Tres recorridos con celular real; registro en `docs/acceptance.md` |
| HU-117 | Producción (9 dic 2026) | `npm test` (238) y 9 pantallas con las tres cuentas y sin sesión: 0 diferencias; el reporte de otro estudiante responde "no existe" y la IA da 403 a quien no es estudiante |
| HU-118 | Documento | |
| HU-04, 94 (dominio) | Prueba + base | 8 dic 2026: `isInstitutionalEmail` rechaza `x@utp.ac.pa.evil.com` y similares; la base rechaza `@gmail.com` y `@utp.ac.pa.evil.com` y acepta `@utp.ac.pa`; la migración 0003 renombró las tres cuentas `@demo` |
| Producción real (B-20) | Navegador en Railway (8 dic 2026) | Login sin acceso rápido ni textos de demostración ni menciones a mantenimiento/autoridad; `estudiante1@` y `estudiante2@` entran y su "Mis reportes" no muestra datos de ejemplo; `estudiante@` (ahora `datos.ejemplo@`) no entra; mantenimiento sin cinta; autoridad con el rótulo discreto "Incluye datos de ejemplo (sintéticos)"; matriz de rutas por cuenta completa coincide |
| Rediseño PC (B-21) | Navegador local y en Railway (8 dic 2026) | A 1280 y 1024 px sin scroll horizontal; cinco pestañas con contador igual al número de tarjetas; búsqueda por código y por lugar (los comodines se tratan como texto); vista de tabla; panel de filtros; panel "Acciones pendientes" y "Próximos vencimientos"; "Validar" abre el detalle. Lógica con pruebas (220 en total). **Sin probar:** el flujo completo del estudiante tras el rediseño con IA (el recorrido no cambió, solo el login), detalle de mantenimiento y autoridad rediseñados |
| HU-83 a 85 | Navegador en Railway (8 dic 2026) | Mapa con 12 teselas de OSM (todas 200), 5 marcadores con coordenadas, atribución "© OpenStreetMap contributors" con enlace, "Sin ubicación en el mapa" con los 3 edificios sin coordenadas, detalle por piso al seleccionar; proyección y encuadre con pruebas en Vitest (212 en total). **Sin probar:** red caída (teselas fallan) y los 3 edificios sin coordenadas |
| HU-119 | Navegador + prueba + base + script | 7 categorías en el formulario a 360×640; C7 se guarda y la base rechaza `C8`; filtro de la bandeja, CSV, ODS 11 y gráficos; catálogo de 8 edificios y 168 nodos importado en base vacía; 44 incidencias, 14 con foto real y lugar sintético; metadatos leídos de vuelta con `exiftool` y borrados por `stripJpegMetadata`. **Sin probar:** IA real con C7 (hace falta la clave); `smoke:validate` falla a propósito hasta añadir una foto "sin incidencia" |
| Campana de avisos (B-21) | Navegador local y en Railway (8 dic 2026) | Panel con "Fuera de plazo (9)", "Por validar (9)" y "Vencen pronto (3)"; el globo marca 18 = 9 + 9 (una incidencia no se cuenta dos veces); se cierra con Escape, con clic fuera y al navegar; cada aviso abre su detalle; "Ver todas las fuera de plazo" abre la pestaña. En Railway: mismos grupos (9, 2 y 3; globo 11) y mismo comportamiento |
| Rediseño estudiante, login y HU-120 (B-22) | Navegador local (8 dic 2026) | A 360 px sin desplazamiento horizontal en inicio, login, Mis reportes y detalle; contadores 51 = 22 + 29; barra de avance y línea de progreso; login a dos columnas a 1440 px; `/` abre la página de inicio sin sesión. Lógica con pruebas (224 en total). **Sin probar:** en Railway hasta desplegar; falta la maqueta `campus.jpg` |
| Rediseño entrega 3 (B-23) | Navegador local y en Railway (8 dic 2026) | A 1440 px sin desplazamiento horizontal en detalle de mantenimiento, indicadores, ODS y mapa; el plazo del detalle coincide con la bandeja (ECO-0039: fuera de plazo); íconos de ODS visibles en la landing y en autoridad (los cuatro archivos responden 200 en Railway); matriz de rutas: autoridad a `/mantenimiento` y mantenimiento a `/autoridad` vuelven a su inicio con el aviso |
| Entrega 4: pulido (B-26) | Navegador en Railway y local con 10 000 incidencias (9 dic 2026) | Auditoría de 12 pantallas (estudiante 360 px; personal 1280 px; landing y login 360 px): sin desplazamiento del documento, sin errores de consola, un `h1` y `lang="es"`, sin imágenes ni controles sin nombre. Hallazgo: a 1280 px la tabla de mantenimiento medía 829 px en un contenedor de 786 y ocultaba "Plazo"; con el relleno compacto mide 786 y no desborda a 1024, 1152, 1280, 1366, 1440, 1536 ni 1920 px, y el clic en el extremo de la fila abre la incidencia. **Rendimiento** (base local con 10 000 incidencias, 6 000 abiertas): consultas de 6 a 45 ms; la bandeja sin filtro tarda 5,3 s y pesa 41 MB porque no tiene paginación; con 200 abiertas 0,15–0,21 s, con 1 000 0,5–0,7 s y con 3 000 ~2 s. **Cambio de contraseña en Railway** con una cuenta temporal (ya borrada): entra con la contraseña inicial, "Contraseña actualizada.", la vieja deja de entrar y la nueva entra. Sesión: cookie de 60 min, sin cookie `/mis-reportes` manda a `/login` |
| Entrega 5: seguridad de cuentas (B-27) | Local y en Railway (9 dic 2026) | Migración 0005 aplicada en Railway. **Límite:** 5 fallos genéricos y el 6.º (con la clave correcta) da "Demasiados intentos. Prueba de nuevo en 15 minutos."; vale para el formulario, para el POST directo a `/api/auth/callback/credentials` (sin sesión, probado en local), para un correo inexistente y para la contraseña actual de `/perfil`; un acierto antes del 5.º reinicia el conteo; el bloqueo de `/perfil` no afecta al login. **Sesiones** (cuenta temporal, ya borrada): al cambiar la contraseña cae la otra sesión y también la de quien la cambió, que va a `/login?aviso=clave`; la vieja no entra y la nueva sí. La variante que dejaba a quien cambió dentro falló 1 de 4 veces por una carrera con peticiones en vuelo; la actual, 4 de 4 en local. Las 4 cuentas entregadas siguen entrando. Postgrado aparece en el mapa de producción tras aplicar `seed:locations`. 237 pruebas |
| HU-121 y cuentas (B-24) | Navegador local (8 dic 2026) | Anónimo a `/perfil` → login; menú con "Mi perfil"; subir foto (aparece en la tarjeta y en el menú tras navegar) y quitarla; nombre corto rechazado y nombre guardado; contraseña corta, no coincide y actual incorrecta rechazadas; cambio correcto: la vieja ya no entra y la nueva sí; mantenimiento abre `/perfil` y "Volver" regresa a su inicio; 360 px sin desplazamiento horizontal. Lógica con pruebas (231 en total). En Railway: Helio ve 2 reportes y Madeline 3 (pestañas 2/2/0 y 3/2/1); la foto sube al bucket real por URL firmada y se muestra; actual incorrecta rechazada; Isaac Bernal entra a `/mantenimiento` e Ismael Ramos a `/autoridad`; autoridad no entra a mantenimiento; las cuentas anteriores (`estudiante1@`) ya no entran. **Sin probar:** el cambio de contraseña con éxito en producción (solo en local, para no tocar las claves entregadas) |
| Entrega 8: "Mostrar más" (HU-43, B-31) | Navegador local, compilación de producción con 3 000 incidencias sintéticas (9 dic 2026) | 48 en el orden de la vista y "48 de 3000 incidencias"; 96 y 144 sin repetidas ni saltos (con empates de fecha en el corte) y sin mover la fila a la vista; al llegar a 100 desaparece el botón; pestaña, filtro y búsqueda vuelven a empezar; Atrás y cambio de vista conservan las 96; 20 filas sin botón; sin desborde a 1024, 1280 y 1440 px. **Tiempos** (tarjetas): 3 000 abiertas 1,4 s y 21 MB → 0,1 s y 0,4 MB; 200 abiertas 0,06 s (HU-45, en local) |
| HU-38 y 41: prueba de humo de la IA (B-32) | `npm run smoke:run` y navegador local a 360 px (9 dic 2026) | 5 de 5 criterios; detalle en `docs/prueba-humo-ia.md` |
