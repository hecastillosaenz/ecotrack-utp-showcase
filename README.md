# EcoTrack UTP

Aplicación web para **reportar, atender y analizar problemas ambientales** del Campus Dr. Víctor Levi Sasso de la
Universidad Tecnológica de Panamá: fugas de agua, residuos, humedad, áreas verdes, sanitarios e infraestructura.

Proyecto semestral de Ingeniería Ambiental · UTP · Grupo 1SF132 · II semestre 2026

| | |
|---|---|
| ▶️ Video demostrativo | <https://youtu.be/QgjcEI7SKIg> |
| 🌐 Aplicación en línea | <https://ecotrack-utp.up.railway.app> (requiere una cuenta) |
| 📄 Documento | [EcoTrack_UTP_documento.pdf](docs/entrega/EcoTrack_UTP_documento.pdf) |
| 📊 Presentación | [EcoTrack_UTP_presentacion.pdf](docs/entrega/EcoTrack_UTP_presentacion.pdf) |

> Los casos, tiempos e indicadores que aparecen en la aplicación y en las capturas son **datos de ejemplo
> (sintéticos)** escritos por el equipo. No son mediciones del campus.

## El problema

En el campus se ven fugas, basura acumulada y daños, pero quien los ve no sabe a quién avisar. EcoTrack UTP
conecta a quien observa el problema con quien puede resolverlo, y guarda lo que pasó con cada caso.

## Tres vistas

**Estudiante (celular).** Toma una foto, la inteligencia artificial sugiere la categoría y la descripción, la
persona confirma, indica el lugar y sigue su caso.

<img src="docs/img/estudiante.png" alt="Reporte desde el celular y seguimiento del caso" width="520">

**Mantenimiento (PC).** Ve los casos por prioridad y plazo, los valida, asigna y solo puede cerrarlos con una foto
del trabajo hecho.

<img src="docs/img/mantenimiento.png" alt="Detalle de un caso en mantenimiento" width="760">

**Autoridad universitaria (PC).** Consulta indicadores, su relación con los ODS 6, 11, 12 y 15, y el mapa del campus.

<img src="docs/img/indicadores.png" alt="Indicadores" width="760">
<img src="docs/img/mapa.png" alt="Mapa del campus con los casos abiertos" width="760">

## Arquitectura

<img src="docs/img/arquitectura.png" alt="Diagrama de arquitectura" width="860">

| Capa | Herramienta |
|---|---|
| Aplicación | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS |
| Datos | PostgreSQL con Drizzle ORM |
| Sesión y validación | Auth.js, bcrypt, Zod |
| Fotos | Almacenamiento privado compatible con S3, con enlaces firmados de 5 minutos |
| Inteligencia artificial | Modelo de visión de OpenAI; solo sugiere, la persona decide |
| Pruebas y despliegue | Vitest · Railway |

<img src="docs/img/datos-y-reglas.png" alt="Estados del caso, tablas y matriz de prioridad" width="860">

## Cómo se desarrolló: SDD con Claude Code

Se usó **desarrollo guiado por especificaciones (SDD)** con [Claude Code](https://claude.com/claude-code) como
asistente de programación. Antes de escribir código, cada función se describió como historia de usuario con sus
criterios de aceptación. Después, una historia a la vez:

**especificar → planificar → aprobar → programar → verificar**

| Documento | Contenido |
|---|---|
| [CLAUDE.md](CLAUDE.md) | Reglas de trabajo del asistente |
| [docs/CONTEXTO.md](docs/CONTEXTO.md) | Punto de entrada de la especificación |
| [docs/HISTORIAS.md](docs/HISTORIAS.md) | Historias de usuario y criterios de aceptación |
| [docs/ARQUITECTURA.md](docs/ARQUITECTURA.md) | Decisiones técnicas |
| [docs/UI-UX.md](docs/UI-UX.md) | Diseño y textos de la interfaz |
| [docs/plan-historia.md](docs/plan-historia.md) · [ejemplo](docs/plan-mapa-fotos.md) | Plantilla de plan y un plan real |
| [docs/verificacion.md](docs/verificacion.md) | Qué se comprobó, cómo y qué quedó pendiente |
| [docs/prueba-humo-ia.md](docs/prueba-humo-ia.md) | Prueba del modelo de IA con 16 fotos |

## Ejecutarlo en local

Requisitos: Node.js 22.12 o superior, PostgreSQL 15 o superior y un bucket compatible con S3 (sin él no se pueden
enviar reportes). La clave de OpenAI es opcional: sin ella el reporte funciona en modo manual.

```bash
npm install
cp .env.example .env.local        # completa los valores; AUTH_SECRET: npx auth secret
npm run db:migrate
npm run seed:locations            # edificios de la UTP con espacios genéricos
npm run seed:users -- --password "elige-una-clave"
npm run seed:demo                 # 44 incidencias de ejemplo
npm run dev                       # http://localhost:3000
```

`seed:users` crea `estudiante.uno@`, `estudiante.dos@`, `mantenimiento.demo@` y `autoridad.demo@utp.ac.pa`, que son
cuentas de ejemplo. Las fotos del campus que usa la demostración no están en este repositorio; en su lugar se carga
una imagen de relleno.

```bash
npm test        # pruebas de la lógica
npm run lint
npm run build
```

## Estructura

```
app/          páginas y acciones por rol: (student), (maintenance), (authority)
components/   interfaz
lib/domain/   reglas puras (prioridad, estados, plazos) con sus pruebas
db/           esquema, migraciones y datos de ejemplo
docs/         especificación, verificación y entregables
```

## Equipo

Isaac Bernal · Helio Castillo · Ismael Ramos · Madeleine Velásquez  
Profesora: Vivian Valenzuela

## Créditos

Mapa base © [colaboradores de OpenStreetMap](https://www.openstreetmap.org/copyright) (ODbL). Los iconos de los ODS son
de las Naciones Unidas, el escudo es de la Universidad Tecnológica de Panamá y los demás logotipos pertenecen a sus
dueños. La portada de la presentación y la ilustración del campus son imágenes generadas con inteligencia artificial.
