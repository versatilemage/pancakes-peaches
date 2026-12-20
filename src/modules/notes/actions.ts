"use server";

import { revalidatePath } from "next/cache";
import { requireDiaryMember } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { noteColors, type NoteColor } from "@/modules/notes/types";

function parseColor(value: FormDataEntryValue | null): NoteColor {
  return typeof value === "string" && noteColors.includes(value as NoteColor)
    ? (value as NoteColor)
    : "sand";
}

export async function createStickyNote(formData: FormData) {
  const { user, diary } = await requireDiaryMember();
  const content = String(formData.get("content") ?? "").trim();

  if (!content) {
    return;
  }

  await prisma.note.create({
    data: {
      authorId: user.id,
      content: content.slice(0, 500),
      color: parseColor(formData.get("color")),
    },
  });

  revalidatePath("/little-things");
  void diary;
}

export async function updateStickyNote(noteId: string, formData: FormData) {
  const { diary } = await requireDiaryMember();
  const content = String(formData.get("content") ?? "").trim();

  const existing = await prisma.note.findFirst({
    where: {
      id: noteId,
      memoryId: null,
      author: { memberships: { some: { diaryId: diary.id } } },
    },
  });

  if (!existing || !content) {
    return;
  }

  await prisma.note.update({
    where: { id: noteId },
    data: {
      content: content.slice(0, 500),
      color: parseColor(formData.get("color")),
    },
  });

  revalidatePath("/little-things");
}

export async function deleteStickyNote(noteId: string) {
  const { diary } = await requireDiaryMember();

  const existing = await prisma.note.findFirst({
    where: {
      id: noteId,
      memoryId: null,
      author: { memberships: { some: { diaryId: diary.id } } },
    },
  });

  if (!existing) {
    return;
  }

  await prisma.note.delete({ where: { id: noteId } });
  revalidatePath("/little-things");
}
