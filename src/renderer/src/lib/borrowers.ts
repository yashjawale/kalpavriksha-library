/** Email domain used by school members (students and staff). Keep in sync with src/main/controllers/users.ts */
export const SCHOOL_EMAIL_DOMAIN = 'kalpavrikshaacademy.com'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase()
}

export function isValidEmail(email: string): boolean {
  return EMAIL_PATTERN.test(normalizeEmail(email))
}

/** True when the borrower is not a school member, i.e. their email is outside the school domain. */
export function isExternalEmail(email: string | null | undefined): boolean {
  if (!email) return false
  return !normalizeEmail(email).endsWith(`@${SCHOOL_EMAIL_DOMAIN}`)
}
