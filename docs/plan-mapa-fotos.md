# Plan de historia — HU-83 a HU-85 · Mapa con fotos (rediseño de `/autoridad/mapa`)

> Escrito el 9 dic 2026. **Aprobado e implementado en local el 9 dic 2026.** Maqueta de diseño en `maqueta/` (solo en la máquina del dueño).
> Se trabaja en local, en la rama `mapa-fotos`: no se sube a `main` ni se despliega.

## 1. Entendimiento
- **Qué pide el dueño:** un mapa de aspecto profesional donde se puedan ver las fotos de los problemas sin que se sature.
- **Diseño:** mapa a pantalla completa con fondo atenuado; un marcador por edificio con la foto del caso más urgente y el número de abiertas; panel a la izquierda con el resumen y la lista de edificios; al elegir un edificio, sus casos como tarjetas con foto, filtro por categoría y una vista ampliada.
- **Cómo no se satura:** nunca hay más de un marcador por edificio; las demás fotos solo aparecen al elegirlo.
- **Dependencias cumplidas:** HU-83 a HU-85 ya funcionan; fotos privadas con enlaces firmados (HU-08).
- **Contradicciones aprobadas y corregidas antes de programar:**
  1. **Permisos** (`ARQUITECTURA.md` §6 y HU-06): hoy la autoridad solo ve indicadores agregados. Propuesta: puede ver, de las incidencias **abiertas**, foto, categoría, lugar, prioridad, estado, código y antigüedad. **Nunca** quién reportó ni la descripción escrita (puede tener datos personales).
  2. **HU-84:** el tamaño del marcador deja de indicar la carga; la indica el número. El color sigue siendo la prioridad más alta, con leyenda en texto.
  3. **HU-85:** la lista por piso y categoría pasa a tarjetas con foto (con el piso) y filtro por categoría. Criterio nuevo: las tarjetas del edificio suman lo mismo que su marcador.

## 2. Archivos
| Archivo | Crear / modificar | Qué cambia |
|---|---|---|
| `docs/HISTORIAS.md`, `docs/UI-UX.md`, `docs/ARQUITECTURA.md` | Modificar | Lo de las tres contradicciones y los textos nuevos de A4 |
| `lib/queries/analytics.ts` | Modificar | Casos abiertos por edificio, sin datos del informante |
| `lib/domain/campus-map.ts` (+ prueba) | Modificar | Zoom intermedio (teselas reducidas), margen para el panel y separación de marcadores muy juntos |
| `app/(authority)/autoridad/mapa/` (`page`, `campus`, `panel`, `view`) | Modificar / crear | Nueva pantalla. Edificio, categoría y foto abierta van en la dirección (`?edificio=&categoria=&caso=`): componentes de servidor |
| `lib/permissions.ts` (+ prueba) | Modificar | La autoridad puede ver los casos abiertos |
| `lib/domain/photo.ts`, `db/seed/demo.ts` | Modificar | La imagen de relleno de los datos de ejemplo lleva un nombre reconocible |

Sin dependencias nuevas. Enlaces firmados solo para tres fotos por edificio y las del edificio elegido.

## 3. Base de datos
- Migración: no.
- Datos de ejemplo: la imagen de relleno se guarda como `ejemplo-*.jpg` para mostrar "Sin foto real" (un usuario no puede subir ese nombre). De las 15 abiertas, 10 tenían foto real; el 10 dic se añadieron fotos del equipo a 8 casos escritos a mano (4 abiertos), sin cambiar categoría, estado, lugar ni fechas, así que las cifras son las mismas. **Al desplegar hay que restablecer los datos**; si no, la imagen de relleno saldría como foto.

## 4. Criterios a verificar
| Criterio (Dado / Cuando / Entonces) | Cómo lo verifico |
|---|---|
| Dado el catálogo, cuando abro el mapa, entonces hay un marcador por edificio con su número de abiertas | Navegador a 1280 px |
| Dado un edificio con una P1 abierta, entonces su marcador usa el color de P1 | Navegador y prueba |
| Dado un edificio elegido, entonces sus tarjetas suman el número del marcador | Navegador |
| Dado un filtro de categoría, entonces solo salen esos casos | Navegador |
| Dada la autoridad, entonces no aparece el nombre, correo ni descripción de quien reportó | Revisar el HTML entregado |
| Dado un estudiante o mantenimiento, cuando piden `/autoridad/mapa`, entonces no entran | Matriz de permisos |
| Dados datos de ejemplo, entonces se ve el rótulo; el mapa muestra "© OpenStreetMap contributors" | Navegador |
| La pantalla se usa bien a 1024 y 1280 px | Navegador |

## 5. Riesgos y fuera de alcance
- Las fotos pueden incluir personas aunque se pida evitarlo; al abrirlas a la autoridad aumenta quién las ve.
- Los enlaces de las fotos vencen en 5 minutos: una página abierta mucho tiempo debe recargarse.
- La Figura 5 del documento muestra el mapa actual; habría que decidir si se cambia.
- **No** incluye zoom ni arrastre (pide una librería nueva), vista satelital, ni este mapa para mantenimiento.

## 6. Estimación
- SP: 5 · Horas estimadas: 3.

## 7. Resultado de la verificación (local, 9 dic 2026)
Los ocho criterios de §4 se cumplen: 7 marcadores para 7 edificios con abiertas; 15 tarjetas para 15 abiertas; los filtros coinciden en los 7 edificios; en 43 páginas no aparece ninguna descripción, nombre ni correo de estudiantes; estudiante, mantenimiento y visitante sin sesión no entran; rótulo y atribución en todas; sin desborde ni errores de consola a 1024 y 1280 px. `lint` y las 242 pruebas pasan. **Falta:** probarlo desplegado en Railway.
