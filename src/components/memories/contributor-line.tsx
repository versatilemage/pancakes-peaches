import { CompanionAvatar } from "@/components/brand/companion-avatar";
import type { MemoryContributor } from "@/modules/memories/types";

export function ContributorLine({
  label,
  person,
}: {
  label: string;
  person: MemoryContributor;
}) {
  return (
    <p className="flex items-center gap-2 text-sm text-soft-grey">
      <CompanionAvatar
        displayName={person.displayName}
        companion={person.companion}
      />
      <span>
        {label} {person.displayName}
      </span>
    </p>
  );
}
