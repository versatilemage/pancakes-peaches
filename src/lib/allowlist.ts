import "server-only";

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

export function getAllowedEmails() {
  return (process.env.ALLOWED_EMAILS ?? "")
    .split(",")
    .map(normalizeEmail)
    .filter(Boolean);
}

export function isAllowedEmail(email: string | null | undefined) {
  if (!email) {
    return false;
  }

  const allowed = getAllowedEmails();
  if (allowed.length === 0) {
    return false;
  }

  return allowed.includes(normalizeEmail(email));
}

export function isGoogleAuthConfigured() {
  return Boolean(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET);
}
