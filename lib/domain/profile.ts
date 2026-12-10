export const MIN_PASSWORD = 8;

export function nameProblem(name: string): string | null {
  const length = name.trim().length;
  if (length < 2) return "Escribe tu nombre.";
  if (length > 80) return "El nombre no puede superar 80 caracteres.";
  return null;
}

export function passwordProblem(current: string, next: string, confirm: string): string | null {
  if (!current) return "Escribe tu contraseña actual.";
  if (next.length < MIN_PASSWORD) return `La nueva contraseña debe tener al menos ${MIN_PASSWORD} caracteres.`;
  if (next === current) return "La nueva contraseña debe ser distinta de la actual.";
  if (next !== confirm) return "Las contraseñas no coinciden.";
  return null;
}

export const newAvatarKey = (userId: string) => `avatars/${userId}/${crypto.randomUUID()}.jpg`;

export function isAvatarKeyFor(key: string, userId: string): boolean {
  const [root, owner, file, ...rest] = key.split("/");
  return root === "avatars" && owner === userId && rest.length === 0 && /^[0-9a-f-]{36}\.jpg$/.test(file ?? "");
}

export const ROLE_LABEL = {
  student: "Estudiante",
  maintenance: "Mantenimiento",
  authority: "Autoridad universitaria",
  admin: "Administración",
} as const;
