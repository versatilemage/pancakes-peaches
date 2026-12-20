import "server-only";

export type { CompanionId } from "@/lib/companion-labels";
export { getCompanionLabel } from "@/lib/companion-labels";

import type { CompanionId } from "@/lib/companion-labels";

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

export function getCompanionForEmail(
  email: string | null | undefined,
): CompanionId | null {
  if (!email) {
    return null;
  }

  const normalized = normalizeEmail(email);
  const pancakeEmail = process.env.PANCAKE_EMAIL?.trim().toLowerCase();
  const peachEmail = process.env.PEACH_EMAIL?.trim().toLowerCase();

  if (pancakeEmail && normalized === pancakeEmail) {
    return "PANCAKE";
  }

  if (peachEmail && normalized === peachEmail) {
    return "PEACH";
  }

  return null;
}
