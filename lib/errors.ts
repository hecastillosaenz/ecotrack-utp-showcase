/** Error cuyo mensaje se puede mostrar al usuario. */
export class UserError extends Error {
  readonly status: number = 400;
}

export class AccessError extends UserError {
  override readonly status = 403;
  constructor() {
    super("No tienes acceso a esta sección.");
  }
}
