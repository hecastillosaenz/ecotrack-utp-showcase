/** Cuentas iniciales. Todas entran con correo y contraseña: no existe acceso sin contraseña. */
export const ACCOUNTS = [
  { email: "estudiante.uno@utp.ac.pa", role: "student", name: "Estudiante Uno" },
  { email: "estudiante.dos@utp.ac.pa", role: "student", name: "Estudiante Dos" },
  { email: "mantenimiento.demo@utp.ac.pa", role: "maintenance", name: "Equipo de Mantenimiento" },
  { email: "autoridad.demo@utp.ac.pa", role: "authority", name: "Autoridad Universitaria" },
] as const;

/** Dueña de las incidencias de ejemplo. Su contraseña no se conoce: nadie puede entrar con ella. */
export const SAMPLE_DATA_OWNER = {
  email: "datos.ejemplo@utp.ac.pa",
  role: "student",
  name: "Datos de ejemplo",
} as const;
