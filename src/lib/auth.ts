export const AUTHORIZED_ADMIN_EMAILS = [
  'rohanjadhav41247@gmail.com',
  'sairang.shirpur@gmail.com',
] as const;

export function isAuthorizedAdmin(email: string | null | undefined): boolean {
  if (!email) return false;
  return AUTHORIZED_ADMIN_EMAILS.includes(email.toLowerCase() as typeof AUTHORIZED_ADMIN_EMAILS[number]);
}
