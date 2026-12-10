/** Todos los usuarios son institucionales; la base lo repite con `users_email_domain_check`. */
export const INSTITUTIONAL_DOMAIN = "utp.ac.pa";

export function isInstitutionalEmail(email: string): boolean {
  return /^[^@\s]+@utp\.ac\.pa$/.test(email.trim().toLowerCase());
}
