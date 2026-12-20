export type CompanionId = "PANCAKE" | "PEACH";

export function getCompanionLabel(companion: CompanionId | null | undefined) {
  if (companion === "PANCAKE") {
    return "Pancake";
  }

  if (companion === "PEACH") {
    return "Peach";
  }

  return null;
}
