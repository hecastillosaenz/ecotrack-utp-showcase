import { describe, expect, it } from "vitest";
import { ACTIONS, ROLES, can, routeRedirect, type Action, type Role } from "./permissions";

// Copia independiente de la matriz de docs/ARQUITECTURA.md §6.
const EXPECTED: Record<Role, Action[]> = {
  student: ["incident:create", "incident:read-own", "photo:upload-report", "ai:classify"],
  maintenance: [
    "incident:read-all",
    "incident:change-status",
    "incident:assign",
    "incident:resolve",
    "incident:reopen",
    "incident:confirm-priority",
    "photo:upload-closure",
  ],
  authority: ["kpi:read", "incident:view-open"],
  admin: [],
};

describe("matriz de permisos", () => {
  for (const role of ROLES) {
    for (const action of ACTIONS) {
      it(`${role} × ${action}`, () => {
        expect(can(role, action)).toBe(EXPECTED[role].includes(action));
      });
    }
  }
});

describe("redirección por rol", () => {
  it("sin sesión va a /login", () => {
    expect(routeRedirect(null, "/mantenimiento")).toBe("/login");
    expect(routeRedirect(null, "/login")).toBeNull();
    expect(routeRedirect(null, "/")).toBeNull(); // la página de inicio es pública
    expect(routeRedirect(null, "/perfil")).toBe("/login");
  });
  it("un rol ajeno vuelve a su inicio con aviso", () => {
    expect(routeRedirect("student", "/mantenimiento")).toBe("/reportar?aviso=acceso");
    expect(routeRedirect("authority", "/reportar/enviado/ECO-0001")).toBe(
      "/autoridad?aviso=acceso",
    );
  });
  it("el propio rol pasa", () => {
    expect(routeRedirect("maintenance", "/mantenimiento/abc")).toBeNull();
  });
  it("el perfil es de cualquier rol con sesión", () => {
    for (const role of ["student", "maintenance", "authority"] as const) expect(routeRedirect(role, "/perfil")).toBeNull();
  });
});
