import "server-only";

import { io } from "next/cache";
import { requireDiaryMember } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { noteColors, type NoteColor, type StickyNote } from "@/modules/notes/types";

function asColor(value: string): NoteColor {
  return noteColors.includes(value as NoteColor) ? (value as NoteColor) : "sand";
}

export async function listStickyNotes(): Promise<StickyNote[]> {
  await io();
  const { diary } = await requireDiaryMember();

  const notes = await prisma.note.findMany({
    where: {
      memoryId: null,
      author: {
        memberships: {
          some: { diaryId: diary.id },
        },
      },
    },
    include: { author: true },
    orderBy: { createdAt: "desc" },
  });

  return notes.map((note) => ({
    id: note.id,
    content: note.content,
    color: asColor(note.color),
    createdAt: note.createdAt.toISOString(),
    author: {
      id: note.author.id,
      displayName: note.author.displayName,
      companion: note.author.companion,
    },
  }));
}
