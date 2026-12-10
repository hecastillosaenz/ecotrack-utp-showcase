import { ArrowRight, Camera, ClipboardCheck, Droplets, FileText, Leaf, LineChart, MapPinned, ScanSearch, Search, Users, Video } from "lucide-react";
import { existsSync } from "node:fs";
import Image from "next/image";
import Link from "next/link";
import path from "node:path";
import { CATEGORIES, CATEGORY_LABEL } from "@/lib/domain/categories";
import { LandingMenu } from "./landing-menu";

const CAMPUS_IMAGE = "/landing/campus.jpg";

// El héroe usa el gris exacto del fondo de la maqueta (#f2f2f2) y la imagen difumina unos píxeles de borde: no se nota el marco.
const FADE =
  "linear-gradient(to right, transparent, #000 5%, #000 95%, transparent), linear-gradient(to bottom, transparent, #000 4%, #000 96%, transparent)";
const FADE_EDGES = { maskImage: FADE, maskComposite: "intersect", WebkitMaskImage: FADE, WebkitMaskComposite: "source-in" } as const;

const GOALS = [
  { n: 6, name: "Agua limpia y saneamiento", text: "Fugas de agua y sanitarios en mal estado." },
  { n: 11, name: "Ciudades y comunidades sostenibles", text: "Humedad, grietas y daños en edificios." },
  { n: 12, name: "Producción y consumo responsables", text: "Residuos y puntos de recolección." },
  { n: 15, name: "Vida de ecosistemas terrestres", text: "Cuidado de las áreas verdes." },
];

const STEPS = [
  { icon: Camera, title: "Tú reportas", text: "Una foto y el lugar, desde el celular y en pocos pasos." },
  { icon: ClipboardCheck, title: "Se atiende", text: "Mantenimiento valida el reporte, lo asigna y lo resuelve con una foto de cierre." },
  { icon: LineChart, title: "Se aprende", text: "La universidad ve dónde se repiten los problemas y decide dónde actuar primero." },
];

const TECH = [
  { icon: Camera, title: "Más ojos cuidando el campus", text: "Cada persona con un celular puede avisar. Lo que antes se quedaba sin registrar ahora llega a quien puede actuar." },
  { icon: ScanSearch, title: "Una ayuda para reconocer el problema", text: "A partir de la foto, la app sugiere de qué problema se trata. La sugerencia es solo eso: siempre decide una persona." },
  { icon: Droplets, title: "Menos agua y menos daño perdidos", text: "Mientras antes se atiende una fuga o una filtración, menos agua se desperdicia y menos se deteriora el edificio." },
  { icon: MapPinned, title: "Decisiones con datos, no con intuición", text: "El mapa y los indicadores por ODS muestran dónde se repiten los problemas, para actuar primero donde más importa." },
];

const WORK = [
  {
    icon: Search,
    title: "Un problema real de Ingeniería Ambiental",
    text: "Elegimos lo que vemos cada día en el campus: fugas, residuos, humedad, áreas verdes, sanitarios y daños. Son problemas pequeños que, sin un registro, se repiten.",
  },
  {
    icon: Users,
    title: "Ideas de soluciones que ya existen",
    text: "Revisamos cómo se gestionan los reportes ciudadanos y las mesas de servicio, y adaptamos esas ideas a un campus universitario.",
  },
  {
    icon: Leaf,
    title: "Datos públicos y propios",
    text: "El catálogo de edificios se apoya en OpenStreetMap y en el conocimiento del equipo; las fotos las tomamos nosotros. Todo dato de ejemplo se marca como tal.",
  },
  {
    icon: Users,
    title: "Trabajo en equipo",
    text: "Somos cuatro: unos levantan el catálogo de edificios y las fotos, otros preparan los entregables y la herramienta.",
  },
  {
    icon: ClipboardCheck,
    title: "Un ciclo completo, no solo una lista",
    text: "Reportar, validar, atender y cerrar con evidencia. Cada reporte se relaciona con un Objetivo de Desarrollo Sostenible.",
  },
  {
    icon: LineChart,
    title: "Resultados honestos",
    text: "Mostramos cómo se mediría el avance (tiempos de atención, reportes por ODS). La demostración no afirma mejoras ambientales medidas.",
  },
];

const DELIVERABLES = [
  { icon: Video, title: "Video de 4 a 6 minutos", text: "La herramienta en uso y sus resultados, explicada por el equipo." },
  { icon: FileText, title: "Documento de 8 a 12 páginas", text: "Justificación, marco teórico, herramienta, resultados y conclusión." },
  { icon: Users, title: "Presentación del grupo", text: "Participan todos los integrantes, basada en el documento." },
];

/** Disco verde del campus: ilustración de respaldo hasta que exista /landing/campus.jpg. */
function CampusArt() {
  const back = [[120, 190, 24], [170, 178, 26], [230, 172, 22], [300, 172, 24], [360, 178, 26], [420, 190, 24]];
  const sides = [[58, 250, 28], [92, 232, 24], [60, 290, 24], [482, 250, 28], [448, 232, 24], [480, 290, 24]];
  const tree = ([x, y, r]: number[]) => (
    <g key={`${x}-${y}`}>
      <circle cx={x} cy={y} r={r} fill="#2f7d43" />
      <circle cx={x - r / 3} cy={y - r / 3} r={r * 0.6} fill="#3f9b57" />
    </g>
  );
  return (
    <svg viewBox="0 0 540 380" role="img" aria-label="Ilustración del campus con árboles y un edificio" className="w-full">
      <ellipse cx="270" cy="318" rx="250" ry="52" fill="#e6e8e3" />
      <ellipse cx="270" cy="306" rx="250" ry="52" fill="#7a5a3a" />
      <ellipse cx="270" cy="290" rx="250" ry="52" fill="#3f9b57" />
      {back.map(tree)}
      <polygon points="140,180 400,180 420,200 160,200" fill="#5d6368" />
      <rect x="160" y="200" width="260" height="48" fill="#c8714a" />
      <rect x="160" y="200" width="260" height="6" fill="#b5603c" />
      <ellipse cx="290" cy="290" rx="150" ry="30" fill="#4a4d4f" />
      <ellipse cx="290" cy="288" rx="62" ry="14" fill="#7cc48a" stroke="#e6c229" strokeWidth="3" />
      <text x="290" y="293" textAnchor="middle" fontSize="14" fontWeight="700" fill="#164f2e">UTP</text>
      {sides.map(tree)}
    </svg>
  );
}

export function Landing() {
  const hasPhoto = existsSync(path.join(process.cwd(), "public", CAMPUS_IMAGE));
  return (
    <div className="bg-surface text-text">
      <header className="sticky top-0 z-20 border-b border-border bg-surface/95 backdrop-blur">
        <nav aria-label="Principal" className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 sm:gap-6 md:px-8">
          <Link href="/" className="flex items-center gap-2 font-display text-lg font-bold whitespace-nowrap">
            <Image src="/landing/utp-logo.jpg" alt="Escudo de la Universidad Tecnológica de Panamá" width={40} height={40} priority />
            EcoTrack UTP
          </Link>
          <div className="ml-auto hidden items-center gap-7 text-sm font-semibold whitespace-nowrap lg:flex">
            <a href="#proposito" className="hover:text-primary">Propósito</a>
            <a href="#tecnologia" className="hover:text-primary">Tecnología</a>
            <a href="#como-trabajamos" className="hover:text-primary">Cómo trabajamos</a>
            <a href="#ods" className="hover:text-primary">ODS</a>
            <a href="#entregables" className="hover:text-primary">Entregables</a>
          </div>
          <Link
            href="/login"
            className="ml-auto inline-flex min-h-11 items-center gap-2 rounded-full bg-text px-5 text-sm font-semibold text-white hover:bg-primary-dark lg:ml-0"
          >
            Ingresar <ArrowRight aria-hidden size={16} />
          </Link>
          <LandingMenu />
        </nav>
      </header>

      <main>
        <div className="overflow-x-clip bg-[#f2f2f2]">
        <section className="mx-auto grid max-w-6xl items-center gap-6 px-4 py-10 md:px-8 lg:grid-cols-[5fr_6fr] lg:gap-4 lg:py-16">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-primary-soft px-3 py-1.5 text-xs font-semibold text-primary-dark">
              <span aria-hidden className="size-2 shrink-0 rounded-full bg-primary" />
              <span>
                Tecnología para el ambiente<span className="hidden sm:inline"> · Ingeniería Ambiental 2026</span>
              </span>
            </p>
            <h1 className="mt-5 font-display text-[clamp(2.25rem,7vw,3.5rem)] leading-[1.05] font-bold">
              Ve el problema.
              <br />
              Repórtalo.
              <br />
              <span className="text-primary">Mira cómo se resuelve.</span>
            </h1>
            <p className="mt-5 max-w-lg text-lg text-text-muted">
              EcoTrack UTP pone la tecnología al servicio del ambiente: lo que ves en el Campus Central, como una fuga,
              un residuo o una pared húmeda, se convierte en una acción que cuida el agua, los espacios y las áreas verdes.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/login"
                className="inline-flex min-h-13 items-center gap-2 rounded-full bg-text px-6 text-[15px] font-semibold text-white hover:bg-primary-dark"
              >
                Ingresar <ArrowRight aria-hidden size={18} />
              </Link>
              <a
                href="#como-trabajamos"
                className="inline-flex min-h-13 items-center rounded-full border border-border-strong px-6 text-[15px] font-semibold hover:bg-primary-soft"
              >
                Cómo trabajamos
              </a>
            </div>
            <ul className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-text-muted">
              {GOALS.map((g) => (
                <li key={g.n} className="flex items-center gap-2">
                  <span className="rounded-md bg-primary px-2 py-0.5 text-xs font-bold text-white">ODS {g.n}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="relative -mx-4 sm:-mx-8 lg:-mr-24 lg:ml-0 xl:-mr-40">
            {hasPhoto ? (
              <Image
                src={CAMPUS_IMAGE}
                alt="Maqueta del Campus Central de la UTP rodeado de áreas verdes"
                width={1372}
                height={768}
                priority
                style={FADE_EDGES}
                className="w-full"
              />
            ) : (
              <CampusArt />
            )}
            <div className="absolute right-4 bottom-2 flex items-center gap-3 rounded-2xl border border-border bg-surface p-3 shadow-card sm:right-8 sm:bottom-4 sm:p-4 lg:right-28 xl:right-44">
              <span className="flex size-10 items-center justify-center rounded-full bg-primary-soft text-primary sm:size-11">
                <Leaf aria-hidden size={22} />
              </span>
              <p>
                <span className="block text-xs text-text-muted">Tipos de problema</span>
                <span className="block font-display text-2xl leading-none font-bold">{CATEGORIES.length}</span>
              </p>
            </div>
          </div>
        </section>
        </div>

        <section id="proposito" className="scroll-mt-20 py-12 md:py-16">
          <div className="mx-auto max-w-6xl px-4 md:px-8">
            <h2 className="font-display text-3xl font-bold">Para qué sirve</h2>
            <p className="mt-3 max-w-2xl text-text-muted">
              En un campus hay muchos problemas ambientales pequeños: una llave que gotea, un basurero que desborda,
              una pared húmeda. Casi nunca quedan registrados, así que nadie sabe cuáles se repiten ni dónde conviene
              actuar primero. EcoTrack UTP le da a cada persona de la comunidad una forma rápida de avisar y a la
              universidad una forma clara de responder y aprender.
            </p>
            <ol className="mt-10 grid gap-4 md:grid-cols-3">
              {STEPS.map(({ icon: Icon, title, text }, index) => (
                <li key={title} className="rounded-card border border-border bg-surface p-6 shadow-card">
                  <span className="flex size-12 items-center justify-center rounded-full bg-primary-soft text-primary">
                    <Icon aria-hidden size={24} />
                  </span>
                  <h3 className="mt-4 font-display text-xl font-bold">
                    {index + 1}. {title}
                  </h3>
                  <p className="mt-2 text-text-muted">{text}</p>
                </li>
              ))}
            </ol>
            <p className="mt-8 text-sm text-text-muted">
              Qué se puede reportar: {CATEGORIES.map((c) => CATEGORY_LABEL[c]).join(" · ")}.
            </p>
          </div>
        </section>

        <section id="tecnologia" className="scroll-mt-20 bg-bg py-12 md:py-16">
          <div className="mx-auto max-w-6xl px-4 md:px-8">
            <h2 className="font-display text-3xl font-bold">Cómo la tecnología ayuda al ambiente</h2>
            <p className="mt-3 max-w-3xl text-text-muted">
              No usamos la tecnología por usarla: la usamos para que los problemas ambientales del campus se vean,
              se atiendan a tiempo y se entiendan mejor.
            </p>
            <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {TECH.map(({ icon: Icon, title, text }) => (
                <li key={title} className="rounded-card border border-border bg-surface p-6 shadow-card">
                  <span className="flex size-12 items-center justify-center rounded-full bg-primary-soft text-primary">
                    <Icon aria-hidden size={24} />
                  </span>
                  <h3 className="mt-4 font-display text-lg font-bold">{title}</h3>
                  <p className="mt-2 text-text-muted">{text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="como-trabajamos" className="scroll-mt-20 py-12 md:py-16">
          <div className="mx-auto max-w-6xl px-4 md:px-8">
            <h2 className="font-display text-3xl font-bold">Cómo trabajamos para cumplir el objetivo de la materia</h2>
            <p className="mt-3 max-w-3xl text-text-muted">
              El proyecto final de Ingeniería Ambiental pide aplicar lo aprendido en una solución con datos públicos o
              propios y tecnologías de la información y la comunicación, sobre un problema real. Así lo hicimos.
            </p>
            <ol className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {WORK.map(({ icon: Icon, title, text }, index) => (
                <li key={title} className="rounded-card border border-border p-6">
                  <span className="flex items-center gap-3">
                    <span className="flex size-10 items-center justify-center rounded-full bg-primary text-white">
                      <Icon aria-hidden size={20} />
                    </span>
                    <span className="text-sm font-bold text-primary">Paso {index + 1}</span>
                  </span>
                  <h3 className="mt-4 font-display text-lg font-bold">{title}</h3>
                  <p className="mt-2 text-text-muted">{text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="ods" className="scroll-mt-20 bg-primary-dark py-16 text-white">
          <div className="mx-auto max-w-6xl px-4 md:px-8">
            <h2 className="font-display text-3xl font-bold">Cada reporte suma a un Objetivo de Desarrollo Sostenible</h2>
            <ul className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {GOALS.map((g) => (
                <li key={g.n} className="rounded-card bg-white/10 p-4 sm:p-6">
                  <Image src={`/landing/ods-${g.n}.png`} alt={`Ícono del ODS ${g.n}`} width={96} height={96} className="rounded-md" />
                  <h3 className="mt-4 font-semibold">{g.name}</h3>
                  <p className="mt-2 text-sm text-white/80">{g.text}</p>
                </li>
              ))}
            </ul>
            <p className="mt-8 text-xs text-white/70">
              Los íconos de los Objetivos de Desarrollo Sostenible son de las Naciones Unidas. Este proyecto académico no
              ha sido aprobado ni respaldado por las Naciones Unidas.
            </p>
          </div>
        </section>

        <section id="entregables" className="scroll-mt-20 py-12 md:py-16">
          <div className="mx-auto max-w-6xl px-4 md:px-8">
            <h2 className="font-display text-3xl font-bold">Lo que entregamos</h2>
            <p className="mt-3 max-w-2xl text-text-muted">
              La herramienta es una parte. El trabajo se completa con tres entregables, hechos en grupo.
            </p>
            <ul className="mt-10 grid gap-4 md:grid-cols-3">
              {DELIVERABLES.map(({ icon: Icon, title, text }) => (
                <li key={title} className="flex gap-4 rounded-card border border-border p-6">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary">
                    <Icon aria-hidden size={22} />
                  </span>
                  <span>
                    <span className="block font-display text-lg font-bold">{title}</span>
                    <span className="mt-1 block text-text-muted">{text}</span>
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-12 flex flex-col items-start gap-4 rounded-card bg-primary-soft p-8 sm:flex-row sm:items-center sm:justify-between">
              <p className="font-display text-2xl font-bold">¿Viste algo en el campus? Cuéntanoslo.</p>
              <Link
                href="/login"
                className="inline-flex min-h-13 items-center gap-2 rounded-full bg-text px-6 text-[15px] font-semibold text-white hover:bg-primary-dark"
              >
                Ingresar <ArrowRight aria-hidden size={18} />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border py-8 text-sm text-text-muted">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 md:px-8">
          <p className="flex items-center gap-2 font-semibold text-text">
            <Image src="/landing/utp-logo.jpg" alt="" width={28} height={28} /> Universidad Tecnológica de Panamá
          </p>
          <p>
            Proyecto académico de Ingeniería Ambiental. No es un sitio oficial de la UTP. Los reportes de ejemplo están
            marcados como datos sintéticos.
          </p>
        </div>
      </footer>
    </div>
  );
}
