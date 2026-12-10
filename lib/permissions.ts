export const ROLES = ["student", "maintenance", "authority", "admin"] as const;
export type Role = (typeof ROLES)[number];

const MATRIX = {
  "incident:create": ["student"],
  "incident:read-own": ["student"],
  "photo:upload-report": ["student"],
  "ai:classify": ["student"],
  "incident:read-all": ["maintenance"],
  "incident:change-status": ["maintenance"],
  "incident:assign": ["maintenance"],
  "incident:resolve": ["maintenance"],
  "incident:reopen": ["maintenance"],
  "incident:confirm-priority": ["maintenance"],
  "photo:upload-closure": ["maintenance"],
  "kpi:read": ["authority"],
  "incident:view-open": ["authority"],
} as const satisfies Record<string, readonly Role[]>;

export type Action = keyof typeof MATRIX;
export const ACTIONS = Object.keys(MATRIX) as Action[];

export function can(role: Role, action: Action): boolean {
  return (MATRIX[action] as readonly Role[]).includes(role);
}

export const HOME_BY_ROLE: Record<Role, string> = {
  student: "/reportar",
  maintenance: "/mantenimiento",
  authority: "/autoridad",
  admin: "/login",
};

const AREAS: { prefix: string; role: Role }[] = [
  { prefix: "/reportar", role: "student" },
  { prefix: "/mis-reportes", role: "student" },
  { prefix: "/mantenimiento", role: "maintenance" },
  { prefix: "/autoridad", role: "authority" },
];

/** Ruta a la que hay que redirigir, o null si puede verla. */
export function routeRedirect(role: Role | null, path: string): string | null {
  const area = AREAS.find(
    (a) => path === a.prefix || path.startsWith(`${a.prefix}/`),
  );
  if (!role) return path === "/login" || path === "/" ? null : "/login";
  if (area && area.role !== role) return `${HOME_BY_ROLE[role]}?aviso=acceso`;
  return null;
}
