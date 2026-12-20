"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireDiaryMember } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { parseMemoryForm } from "@/modules/memories/validation";
import type { MemoryFormState } from "@/modules/memories/types";

async function syncTags(memoryId: string, tags: string[]) {
  await prisma.memoryTag.deleteMany({ where: { memoryId } });

  for (const name of tags) {
    const tag = await prisma.tag.upsert({
      where: { name },
      update: {},
      create: { name },
    });

    await prisma.memoryTag.create({
      data: {
        memoryId,
        tagId: tag.id,
      },
    });
  }
}

async function replaceLocations(
  memoryId: string,
  locations: Array<{
    placeName: string;
    formattedAddress?: string | null;
    latitude: number;
    longitude: number;
    googlePlaceId?: string | null;
    note?: string | null;
    arrivalTime?: string | null;
  }>,
) {
  await prisma.location.deleteMany({ where: { memoryId } });

  if (locations.length === 0) {
    return;
  }

  await prisma.location.createMany({
    data: locations.map((location, index) => ({
      memoryId,
      placeName: location.placeName,
      formattedAddress: location.formattedAddress ?? null,
      latitude: location.latitude,
      longitude: location.longitude,
      googlePlaceId: location.googlePlaceId ?? null,
      visitOrder: index + 1,
      note: location.note ?? null,
      arrivalTime: location.arrivalTime ?? null,
    })),
  });
}

async function replaceMemoryNote(
  memoryId: string,
  authorId: string,
  content: string | null,
) {
  const existing = await prisma.note.findFirst({
    where: { memoryId },
    orderBy: { createdAt: "asc" },
  });

  if (!content) {
    if (existing) {
      await prisma.note.delete({ where: { id: existing.id } });
    }
    return;
  }

  if (existing) {
    await prisma.note.update({
      where: { id: existing.id },
      data: { content, authorId },
    });
    return;
  }

  await prisma.note.create({
    data: {
      memoryId,
      authorId,
      content,
    },
  });
}

function revalidateDiary(memoryId?: string) {
  revalidatePath("/");
  revalidatePath("/map");
  revalidatePath("/photographs");
  revalidatePath("/plans");
  revalidatePath("/memories/new");
  if (memoryId) {
    revalidatePath(`/memories/${memoryId}`);
    revalidatePath(`/memories/${memoryId}/edit`);
  }
}

export async function createMemory(
  _prevState: MemoryFormState,
  formData: FormData,
): Promise<MemoryFormState> {
  const { user, diary } = await requireDiaryMember();
  const parsed = parseMemoryForm(formData);

  if (!parsed.ok) {
    return { error: parsed.error, fieldErrors: parsed.fieldErrors };
  }

  const memory = await prisma.memory.create({
    data: {
      diaryId: diary.id,
      title: parsed.data.title,
      description: parsed.data.description,
      eventDate: parsed.data.eventDate,
      startTime: parsed.data.startTime,
      status: parsed.data.status,
      googlePhotosAlbumUrl: parsed.data.googlePhotosAlbumUrl,
      createdById: user.id,
      updatedById: user.id,
    },
  });

  await replaceLocations(memory.id, parsed.data.locations);
  await replaceMemoryNote(memory.id, user.id, parsed.data.notes);
  await syncTags(memory.id, parsed.data.tags);
  revalidateDiary(memory.id);
  redirect(`/memories/${memory.id}?saved=1`);
}

export async function updateMemory(
  memoryId: string,
  _prevState: MemoryFormState,
  formData: FormData,
): Promise<MemoryFormState> {
  const { user, diary } = await requireDiaryMember();
  const parsed = parseMemoryForm(formData);

  if (!parsed.ok) {
    return { error: parsed.error, fieldErrors: parsed.fieldErrors };
  }

  const existing = await prisma.memory.findFirst({
    where: { id: memoryId, diaryId: diary.id, deletedAt: null },
  });

  if (!existing) {
    return { error: "This memory is no longer in the diary." };
  }

  await prisma.memory.update({
    where: { id: memoryId },
    data: {
      title: parsed.data.title,
      description: parsed.data.description,
      eventDate: parsed.data.eventDate,
      startTime: parsed.data.startTime,
      status: parsed.data.status,
      googlePhotosAlbumUrl: parsed.data.googlePhotosAlbumUrl,
      updatedById: user.id,
    },
  });

  await replaceLocations(memoryId, parsed.data.locations);
  await replaceMemoryNote(memoryId, user.id, parsed.data.notes);
  await syncTags(memoryId, parsed.data.tags);
  revalidateDiary(memoryId);
  redirect(`/memories/${memoryId}?saved=1`);
}

export async function deleteMemory(memoryId: string) {
  const { user, diary } = await requireDiaryMember();

  const existing = await prisma.memory.findFirst({
    where: { id: memoryId, diaryId: diary.id, deletedAt: null },
  });

  if (!existing) {
    redirect("/");
  }

  await prisma.memory.update({
    where: { id: memoryId },
    data: {
      deletedAt: new Date(),
      updatedById: user.id,
    },
  });

  revalidateDiary(memoryId);
  redirect(existing.status === "PLANNED" ? "/plans" : "/");
}

export async function markPlanCompleted(memoryId: string) {
  const { user, diary } = await requireDiaryMember();

  const existing = await prisma.memory.findFirst({
    where: {
      id: memoryId,
      diaryId: diary.id,
      deletedAt: null,
      status: "PLANNED",
    },
  });

  if (!existing) {
    redirect("/plans");
  }

  await prisma.memory.update({
    where: { id: memoryId },
    data: {
      status: "COMPLETED",
      updatedById: user.id,
    },
  });

  revalidateDiary(memoryId);
  redirect(`/memories/${memoryId}/edit`);
}
