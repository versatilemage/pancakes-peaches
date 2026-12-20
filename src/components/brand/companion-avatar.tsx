import { CompanionArt } from "@/components/brand/companion-art";
import { getCompanionLabel, type CompanionId } from "@/lib/companion-labels";

type CompanionAvatarProps = {
  displayName: string;
  companion?: CompanionId | null;
  size?: "sm" | "md";
};

export function CompanionAvatar({
  displayName,
  companion,
  size = "sm",
}: CompanionAvatarProps) {
  const label = getCompanionLabel(companion);
  const dimension = size === "sm" ? "h-8 w-8" : "h-12 w-12";
  const accessibleName = label
    ? `${label}, ${displayName}`
    : displayName;

  if (!companion) {
    const initial = displayName.trim().charAt(0).toUpperCase() || "Y";

    return (
      <span
        className={`flex ${dimension} items-center justify-center rounded-full bg-warm-sand font-serif text-lg`}
        aria-label={accessibleName}
      >
        {initial}
      </span>
    );
  }

  return (
    <span
      className={`inline-flex ${dimension} items-center justify-center overflow-hidden rounded-full bg-warm-sand`}
      aria-label={accessibleName}
    >
      <CompanionArt companion={companion} className="h-full w-full" title={accessibleName} />
    </span>
  );
}
