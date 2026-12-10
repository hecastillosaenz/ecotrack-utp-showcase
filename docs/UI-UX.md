# EcoTrack UTP — Guía de UI/UX (v2)

> Diseño de referencia (lienzo interactivo): https://claude.ai/artifact/R4HtrpEfRt7RxiEgLNL77s
> Si este documento y el lienzo difieren, **manda este documento**; avisa la diferencia.
> Los datos que aparecen en pantallas y ejemplos (edificios, códigos, fechas, cifras) son **de ejemplo**.

## 1. Principios

1. **Una acción dominante por pantalla.** En la comunidad, reportar está a un toque desde cualquier pantalla (botón de cámara central).
2. **Móvil primero** para la comunidad (desde 360 px); **PC** para mantenimiento y autoridad (desde 1024 px).
3. **Solo foto, ubicación y categoría son obligatorias.**
4. **La IA sugiere, la persona decide.** Toda sugerencia lleva el sello "Sugerido por IA" y es editable.
5. **El estado y la prioridad siempre llevan texto.** El color refuerza, nunca es el único indicador.
6. **Datos sintéticos siempre rotulados** en dashboard, panel ODS y mapa con el rótulo discreto "Incluye datos de ejemplo (sintéticos)" (sin botón de cerrar; desaparece solo si ya no hay datos de ejemplo).
7. **Español claro, sin tecnicismos.** La comunidad ve estados en su lenguaje (§4).

## 2. Tokens

### 2.1 Color

| Token | Valor | Uso |
|---|---|---|
| `--primary` | `#1F6B3F` | Botones principales, activo, enlaces (blanco encima ≈ 6,5:1) |
| `--primary-dark` | `#164F2E` | Cabeceras verdes curvas |
| `--primary-soft` | `#E3F0E7` | Fondos suaves, chip seleccionado, sello de IA |
| `--bg` | `#F2F3F0` | Fondo de la app |
| `--surface` | `#FFFFFF` | Tarjetas, hojas, barra inferior |
| `--border` | `#E4E5E0` | Bordes y divisores |
| `--border-strong` | `#D3D6CF` | Bordes de campos y punteados |
| `--text` | `#1F2420` | Texto principal (≈ 14:1 sobre `--bg`) |
| `--text-muted` | `#5F6660` | Texto secundario (≈ 5,3:1 sobre `--bg`) |
| `--accent-lime` | `#CDEB76` | **Solo** en la barra lateral oscura, con texto `#16201B` |
| `--sidebar` | `#16201B` | Barra lateral de mantenimiento y autoridad |
| `--synthetic-bg` / `--synthetic-fg` | `#F8E1C4` / `#7A4B0F` | Aviso de datos de ejemplo (sintéticos) |
| `--danger` | `#8A2C1F` | Errores y "fuera de plazo" |

Los contrastes son cálculos con la fórmula de WCAG; verifícalos con una herramienta en HU-113.

### 2.2 Prioridad

| Prioridad | Insignia (fondo / texto) | Franja de tarjeta (texto blanco) | Plazo objetivo* |
|---|---|---|---|
| P1 · Crítica | `#F4D3CE` / `#8A2C1F` | `#B3261E` | 24 h |
| P2 · Alta | `#F9E3C6` / `#7A4B0F` | `#A85A00` | 3 días |
| P3 · Media | `#F8F0C8` / `#6B5A00` | `#7A6800` | 7 días |
| P4 · Baja | `#DCEBDD` / `#164F2E` | `#2E7D4F` | 14 días |

\*Supuestos de diseño, no norma.

### 2.3 Estado

| Interno | Texto para la comunidad | Fondo / texto |
|---|---|---|
| received | Recibido | `#EDECE8` / `#3F3F3F` |
| validated | En revisión | `#DCE8F5` / `#1F4E79` |
| assigned | Asignado | `#E6E1F2` / `#4B3B7A` |
| in_progress | En atención | `#F9E3C6` / `#7A4B0F` |
| resolved | Resuelto | `#DCEBDD` / `#164F2E` |
| reopened | Reabierto | `#F4D3CE` / `#8A2C1F` |
| duplicate | Ya reportado | `#EDECE8` / `#5A5A5A` |
| cancelled | Cerrado sin acción | `#EDECE8` / `#5A5A5A` |

Mantenimiento y autoridad ven el término interno en español: Recibida, Validada, Asignada, En atención, Resuelta, Reabierta, Duplicada, Cancelada.

### 2.4 Tipografía

| Rol | Fuente | Tamaño / peso |
|---|---|---|
| Título de pantalla | Outfit | 26 / 700 (escritorio 28–30) |
| Subtítulo de sección | Outfit | 17–18 / 600 |
| Cifra de indicador | Outfit | 32–36 / 700 |
| Texto base | Inter | 14–15 / 400 |
| Etiquetas, metadatos | Inter | 12–13 / 500–600 (nunca < 11 px) |

Carga con `next/font/google` (sin `<link>` manual).

### 2.5 Forma y espacio

- Espaciado: múltiplos de 4 px. Separación entre tarjetas: 10–12 px. Margen lateral en móvil: 16–20 px.
- Radios: tarjetas 18–20 px, campos 14 px, botones e insignias en píldora (`999px`), cabecera verde 28–36 px abajo.
- Sombras: solo en la tarjeta superpuesta a la cabecera y en la barra inferior (suaves).
- Objetivo táctil ≥ 44 × 44 px. Foco visible: anillo de 2 px `--primary`.
- Íconos: lucide-react, trazo 2, 18–22 px. Sin emojis.

## 3. Componentes

| Componente | Descripción | Reglas |
|---|---|---|
| `Button` | Principal (verde lleno), secundario (borde verde), deshabilitado (gris) | Alto 52–54 px en móvil, ancho completo en formularios |
| `PriorityBadge` | Píldora "P1"–"P4" | Siempre con texto |
| `StatusBadge` | Píldora con el estado | Texto según el rol (§2.3) |
| `AiSuggestionTag` | Píldora verde suave con ícono de destello: "Sugerido por IA" | Acompaña toda sugerencia |
| `CategoryChips` | Siete chips seleccionables (C7 "Daño en infraestructura" antes de "Otro"); el sugerido viene preseleccionado | `aria-pressed`; seleccionado = borde 2 px verde + fondo suave |
| `LocationPicker` | Edificio → (piso · espacio) en cascada | Cambiar edificio reinicia piso y espacio |
| `PhotoCapture` | Visor oscuro con esquinas de encuadre y obturador central | Botones Galería y Cancelar a los lados |
| `IncidentCard` (comunidad) | Mosaico de categoría + título + lugar + estado | Sin prioridad (la comunidad no la ve) |
| `IncidentTable` (mantenimiento) | Fila con prioridad, miniatura, código, categoría, lugar, estado, antigüedad y plazo; toda la fila abre la incidencia | Plazo en `--danger` si está fuera de plazo |
| `Timeline` | Puntos verticales: hecho (verde lleno), actual (aro ámbar), pendiente (aro gris) | Fecha y actor en cada punto |
| `SegmentedTabs` | Píldora con 2–3 opciones | `role="tablist"` |
| `CounterTabs` (v0.6, mantenimiento) | Cinco vistas (Todas · Por validar · Asignadas a mí · En atención · Fuera de plazo), cada una con su contador en un cuadro de color y la etiqueta en mayúsculas; la activa lleva una línea superior del color | El color acompaña al número y al texto, nunca va solo |
| `WorkCard` (v0.6, mantenimiento) | Tarjeta: etiqueta de prioridad y estado; categoría con ícono y lugar; miniatura; `SlaBar`; asignado con iniciales, código y antigüedad; toda la tarjeta abre la incidencia | Vista "Tarjetas" por defecto; "Tabla" es la alternativa |
| `SlaBar` (v0.6) | Barra del plazo transcurrido: verde, ámbar desde el 75 %, rojo si venció | Siempre con el texto del plazo |
| `ActionsPanel` (v0.6) | Panel derecho (desde 1280 px): "Acciones pendientes" (validar lo recibido) y "Próximos vencimientos" | Con contador de color en cada sección |
| `StaffTopbar` (v0.6) | Barra superior: sección, búsqueda por código o lugar (solo mantenimiento), campana de avisos y menú de usuario con iniciales | La campana abre un panel con tres grupos calculados de lo que ya existe: "Fuera de plazo", "Por validar" y "Vencen pronto" (cada incidencia una sola vez); el globo suma fuera de plazo + por validar; se cierra al navegar, con Escape y al hacer clic fuera. Sin avisos: "Sin avisos." No hay notificaciones push ni por correo |
| `StatusProgress` (v0.6, comunidad) | Línea de cinco pasos (Recibido → Validado → Asignado → En atención → Resuelto); reabierto vuelve a En atención; duplicado y cancelado no la muestran | Cada paso con su texto; el actual con `aria-current="step"` |
| `PageHeader` (v0.6, comunidad) | Encabezado blanco fijo arriba con título y menú; pestañas `SegmentedTabs` sobre fondo claro con contador por pestaña (Todos · Abiertos · Cerrados) | El contador es número, no solo color |
| `KpiCard` (v0.6, autoridad) | Tarjeta blanca con cuadro de color e ícono, etiqueta, cifra grande y nota | Una cifra por tarjeta; el color nunca va solo |
| `UserMenu` (v0.6) | Foto de perfil o iniciales; al abrirlo: nombre, correo, "Mi perfil" y "Cerrar sesión" | Lee nombre y foto de la base, no de la sesión |
| `StaffPageHeader` (v0.6) | Título, una línea que dice para qué sirve la pantalla y acciones a la derecha | Indicadores, ODS y Mapa |
| `SyntheticBanner` | Etiqueta ámbar discreta "Incluye datos de ejemplo (sintéticos)" | Permanente y sin botón de cerrar; solo existe donde hay datos de ejemplo |
| `BottomNav` | Barra inferior blanca, radio arriba | Solo comunidad: Inicio · cámara central · Mis reportes |
| `Sidebar` (riel, v0.6) | Riel oscuro de 84 px con ícono y etiqueta corta; activo en lima | Mantenimiento (Mi trabajo · Mis tareas) y autoridad (Indicadores · ODS · Mapa); fijo al desplazar |

## 4. Pantallas

### Comunidad (móvil)
| Código | Ruta | Contenido | Acción dominante |
|---|---|---|---|
| A-1 | `/` · v0.6 | Página de inicio pública (si hay sesión, redirige a la pantalla del rol): barra con el escudo de la UTP, héroe "Ve el problema. Repórtalo. Mira cómo se resuelve." con ilustración del campus (`public/landing/campus.jpg` si existe; si no, un dibujo de respaldo) y tarjeta de "Tipos de problema"; "Para qué sirve" en tres pasos; "Cómo trabajamos para cumplir el objetivo de la materia" (seis tarjetas); ODS 6, 11, 12 y 15; entregables del proyecto final (video de 4 a 6 min, documento de 8 a 12 páginas, presentación). Pie: "No es un sitio oficial de la UTP". Sin cifras de resultados ni enlaces a las áreas de mantenimiento o autoridad | Ingresar |
| A0 | `/login` | Móvil: cabecera verde curva con el escudo de la UTP; escritorio (desde 1024 px): dos columnas, marca y "Reporta un problema del campus y sigue su atención hasta que se resuelva." a la izquierda, "Iniciar sesión" a la derecha; "Bienvenido de nuevo"; correo y contraseña (v0.6: sin acceso rápido). Nunca menciona mantenimiento ni autoridad | Entrar |
| P1 | `/perfil` · v0.6 | Para cualquier rol: "Volver", "Mi perfil"; tarjeta con foto grande (o iniciales), nombre, correo y rol, "Subir foto"/"Cambiar foto" y "Quitar foto"; tarjeta "Nombre" (Guardar); tarjeta "Contraseña" (actual, nueva, confirmar; "Cambiar contraseña"). Mensajes: "Nombre guardado.", "Contraseña actualizada.", "Escribe tu nombre.", "La contraseña actual no es correcta.", "Las contraseñas no coinciden." | Guardar |
| C1 | `/inicio` · **opcional, sin historia** | Cabecera "Hola, {nombre}"; tarjeta superpuesta "¿Viste un problema?" con contadores Enviados · En curso · Resueltos; últimos 3 reportes. Si no se construye, el estudiante aterriza en `/reportar` (HU-05) y la barra inferior queda: cámara central · Mis reportes | Reportar un problema |
| C2 | `/reportar` (paso 1) | Visor de cámara a pantalla completa, "Paso 1 de 2", nota de privacidad (sin GPS, evita rostros) | Obturador |
| C3 | `/reportar` (paso 2) | Miniatura + Cambiar; "¿Qué problema es?" con sello de IA y chips; descripción opcional (≤ 280); ¿Dónde está? (edificio, piso, espacio); casilla "Hay riesgo para las personas" | Enviar reporte |
| C4 | `/reportar/enviado/[code]` | Check grande, "Reporte enviado", código `ECO-####`, resumen | Ver mi reporte |
| C5 | `/mis-reportes` | Encabezado fijo con pestañas Todos · Abiertos · Cerrados y su contador; tarjetas con estado y barra de avance | Abrir un reporte |
| C6 | `/mis-reportes/[id]` | Título, tarjeta con estado, fecha y `StatusProgress`, foto, problema y lugar, línea de tiempo | — |

### Mantenimiento (PC)
| Código | Ruta | Contenido | Acción dominante |
|---|---|---|---|
| M1 | `/mantenimiento` | "Mi trabajo" (v0.6): `CounterTabs`; barra con "Filtros" (se abren o se cierran; abiertos mientras haya alguno activo), búsqueda activa y el cambio Tarjetas / Tabla; incidencias ordenadas por prioridad y antigüedad; `ActionsPanel` a la derecha | Abrir incidencia |
| M2 | `/mantenimiento/[id]` | v0.6: tarjeta principal con prioridad, estado, código, categoría, lugar, `SlaBar`, responsable y fecha de recepción (alerta de riesgo dentro); a la izquierda foto, detalle e historial; a la derecha, tarjetas "Acciones" y "Prioridad". Categoría sugerida vs. confirmada; prioridad sugerida (con su razón) vs. confirmada; motivo obligatorio si cambia; asignar; historial | Botón según el estado (Validar, Asignar, Iniciar atención, Resolver) |
| M3 | Hoja sobre M2 | Foto de evidencia (obligatoria), nota de cierre opcional | Marcar resuelta (deshabilitado sin foto) |

### Autoridad (escritorio)
| Código | Ruta | Contenido |
|---|---|---|
| A1 | `/autoridad` | Filtros (período, edificio, categoría); banner sintético; 5 KPI (incidencias, mediana hasta asignación, mediana hasta resolución, % en plazo con anillo, abiertas > 7 días); barras por semana; dona por categoría con ODS; tabla por edificio con punto recurrente; cumplimiento por prioridad |
| A3 | `/autoridad/ods` | Una tarjeta por ODS (6, 11, 12, 15) con su ícono oficial de la ONU (`public/landing/ods-N.png`): total, categorías, resueltas en plazo y qué decisión habilita. Nota: una incidencia puede contar en más de un ODS |
| A4 | `/autoridad/mapa` | **Opcional** (se recorta primero). Mapa del campus a pantalla completa (OpenStreetMap atenuado, vista fija, con atribución). Un marcador con foto por edificio; panel con resumen y edificios; al elegir uno, sus casos con foto, filtro por categoría y vista ampliada. Textos (v0.7): "Dónde están los problemas abiertos y cómo se ven.", "Abiertas", "Críticas", "Fuera de plazo", "Todos los edificios", "Todas", "Sin foto real", "Sin incidencias abiertas.", "Cerrar" |

## 5. Estados no ideales (texto exacto)

| Situación | Comportamiento | Texto |
|---|---|---|
| IA analizando | Indicador en la tarjeta de sugerencia; se puede enviar sin esperar | "Analizando tu foto…" |
| IA falla o está apagada | Se oculta la sugerencia; modo manual | "No pudimos sugerir una categoría. Elígela tú." |
| Foto no concluyente | Categoría "Otro", editable | "No vemos un problema claro en la foto. Si lo hay, elige la categoría; si no, no envíes el reporte." |
| Falla al subir la foto | Se conserva la vista previa | "No se pudo subir la foto. Inténtalo de nuevo." |
| Falla al enviar | Se conserva el formulario; reintento sin duplicar | "No se pudo enviar. Tu reporte sigue aquí; inténtalo de nuevo." |
| Lista vacía | Ofrece la acción del rol | "Aún no has reportado nada. Empieza con una foto." |
| Sin permiso | Redirige a la vista inicial del rol | "No tienes acceso a esta sección." |
| Credenciales inválidas | Mismo texto para cualquier error | "Correo o contraseña incorrectos." |
| Demasiados intentos (v0.7) | Login y contraseña actual de `/perfil`; 5 en 15 min | "Demasiados intentos. Prueba de nuevo en N minutos." |
| Contraseña cambiada (v0.7) | Cierra la sesión y lleva a `/login?aviso=clave` | "Contraseña actualizada. Entra de nuevo con la nueva." |
| Posible duplicado (opcional) | Solo advierte | "Ya hay un reporte parecido en este lugar. ¿Es el mismo problema?" |
| Cierre sin foto | Botón deshabilitado | "Agrega la foto de evidencia para poder cerrar." |
| Búsqueda sin coincidencias (v0.6) | Lista vacía | "Sin resultados para «texto»." |
| Más de 48 incidencias en la bandeja | Las primeras 48; el botón añade otras 48 | "48 de 200 incidencias" · "Mostrar más" |
| Sin acciones o vencimientos (v0.6) | Texto en el panel | "Nada por validar." · "Sin vencimientos próximos." |
| Edificio sin coordenadas (v0.6, mapa) | Se lista bajo el mapa | "Sin ubicación en el mapa" |

## 6. Accesibilidad mínima

- Toda entrada tiene `<label>`; los botones solo con ícono llevan `aria-label`.
- Elementos interactivos reales (`<button>`, `<a href>`), nunca `onClick` en un `<div>`.
- Contraste ≥ 4,5:1 en texto; el estado y la prioridad se distinguen en escala de grises por su texto.
- Sin desplazamiento horizontal a 360 px (comunidad) ni a 1024 px (mantenimiento y autoridad).

## 7. Lo que no se hace (decisiones tomadas)

- Vidrio o texto sobre fotografías (falla el contraste en exteriores).
- Puntos, insignias, cartera o clasificación de usuarios.
- Clima, ilustraciones decorativas o "análisis predictivo".
- Comentarios o adjuntos múltiples en las tarjetas. (v0.6: las tarjetas de mantenimiento muestran **iniciales** de la persona asignada, no fotos de perfil.)
- Modo oscuro.
