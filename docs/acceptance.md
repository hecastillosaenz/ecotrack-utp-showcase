# Verificación de aceptación

## Flujo de la demostración (HU-115)

> Los pasos se redactaron a partir de las historias: la "Sección 10.4 del documento de proyecto" no
> está en el paquete. Antes de empezar: abrir la URL y ejecutar `npm run demo:reset` una hora antes.

Cuentas: todas entran en `/login` con correo y contraseña. Estudiantes: `estudiante.uno@utp.ac.pa` y `estudiante.dos@utp.ac.pa`;
en PC, `mantenimiento.demo@utp.ac.pa` (mantenimiento) e `autoridad.demo@utp.ac.pa` (autoridad). Las contraseñas las tiene el dueño (no están en el repositorio).

| # | Dónde | Acción | Resultado esperado |
|---|---|---|---|
| 1 | Celular · estudiante | Tomar foto → Usar esta foto → elegir categoría y edificio → Enviar reporte | Pantalla "Reporte enviado" con código `ECO-####` |
| 2 | Celular · estudiante | Mis reportes → abrir el reporte | Foto, estado "Recibido" y línea de tiempo |
| 3 | PC · mantenimiento | Abrir el reporte → Confirmar prioridad → Validar → Asignar → Iniciar atención | El botón principal cambia en cada paso y el historial crece |
| 4 | PC · mantenimiento | Resolver → foto de evidencia (guardada antes en el PC) → Marcar como resuelta | Estado "Resuelta" |
| 5 | Celular · estudiante | Volver al reporte | Evento "Resuelto" con la foto de cierre |
| 6 | Escritorio · autoridad | Indicadores → filtrar por categoría → ODS → Mapa | Cifras, gráficos y rótulo discreto "Incluye datos de ejemplo (sintéticos)" |

## Registro de ejecuciones (HU-116: tres seguidas sin fallos)

| Fecha | Dispositivo | Ejecutó | Resultado |
|---|---|---|---|
| | | | |
| | | | |
| | | | |

## Rutas protegidas por cuenta (HU-09 y HU-117)

"Inicio" = redirige a su vista inicial con "No tienes acceso a esta sección."

| Ruta | estudiante | mantenimiento | autoridad | Local (2 dic 2026) | Railway |
|---|---|---|---|---|---|
| `/reportar` | Entra | Inicio | Inicio | Coincide | Coincide (9 dic 2026) |
| `/mis-reportes` | Entra | Inicio | Inicio | Coincide | Coincide (9 dic 2026) |
| `/mantenimiento` | Inicio | Entra | Inicio | Coincide | Coincide (9 dic 2026) |
| `/autoridad` | Inicio | Inicio | Entra | Coincide | Coincide (9 dic 2026) |
| `/mis-reportes/[id]` propio | Entra | Inicio | Inicio | — | Coincide (9 dic 2026) |
| `/mis-reportes/[id]` de otro estudiante | No existe | — | — | — | Coincide (9 dic 2026) |
| `/mantenimiento/[id]` | Inicio | Entra | Inicio | — | Coincide (9 dic 2026) |
| `/autoridad/ods` y `/autoridad/mapa` | Inicio | Inicio | Entra | — | Coincide (9 dic 2026) |
| `/perfil` | Entra | Entra | Entra | — | Coincide (9 dic 2026) |

Sin sesión, todas las anteriores llevan a `/login`. `/diseno` es pública a propósito: muestras de diseño sin datos. `POST /api/ai/classify` responde 403 a quien no es estudiante (9 dic 2026).
