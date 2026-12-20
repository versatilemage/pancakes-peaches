import type { CompanionId } from "@/lib/companion-labels";

export const noteColors = ["sand", "rose", "sage", "paper"] as const;
export type NoteColor = (typeof noteColors)[number];

export type StickyNote = {
  id: string;
  content: string;
  color: NoteColor;
  createdAt: string;
  author: {
    id: string;
    displayName: string;
    companion: CompanionId | null;
  };
};
