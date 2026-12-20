import "server-only";

import { io } from "next/cache";
import { toDateInputValue } from "@/lib/dates";
import { requireDiaryMember } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import type { CompanionId } from "@/lib/companion-labels";
import type {
  DiaryFilters,
  MemoryContributor,
  MemoryRecord,
} from "@/modules/memories/types";
import { parseDateInput } from "@/lib/dates";

const memoryInclude = {
  createdBy: true,
  updatedBy: true,
  locations: {
    orderBy: { visitOrder: "asc" as const },
  },
  notes: {
    include: { author: true },
    orderBy: { createdAt: "asc" as const },
  },
  tags: {
    include: { tag: true },
  },
};

function toContributor(user: {
  id: string;
  displayName: string;
  companion: CompanionId | null;
}): MemoryContributor {
  return {
    id: user.id,
    displayName: user.displayName,
    companion: user.companion,
  };
}

function toMemoryRecord(memory: {
  id: string;
  title: string;
  description: string | null;
  eventDate: Date;
  startTime: string | null;
  status: "PLANNED" | "COMPLETED";
  googlePhotosAlbumUrl: string | null;
  createdAt: Date;
  updatedAt: Date;
  createdBy: { id: string; displayName: string; companion: CompanionId | null };
  updatedBy: { id: string; displayName: string; companion: CompanionId | null };
  locations: Array<{
    id: string;
    placeName: string;
    formattedAddress: string | null;
    latitude: { toString(): string } | number;
    longitude: { toString(): string } | number;
    googlePlaceId: string | null;
    visitOrder: number;
    note: string | null;
    arrivalTime: string | null;
  }>;
  notes: Array<{
    id: string;
    content: string;
    createdAt: Date;
    author: { id: string; displayName: string; companion: CompanionId | null };
  }>;
  tags: Array<{ tag: { name: string } }>;
}): MemoryRecord {
  return {
    id: memory.id,
    title: memory.title,
    description: memory.description,
    eventDate: toDateInputValue(memory.eventDate),
    startTime: memory.startTime,
    status: memory.status,
    googlePhotosAlbumUrl: memory.googlePhotosAlbumUrl,
    createdAt: memory.createdAt.toISOString(),
    updatedAt: memory.updatedAt.toISOString(),
    createdBy: toContributor(memory.createdBy),
    updatedBy: toContributor(memory.updatedBy),
    locations: memory.locations.map((location) => ({
      id: location.id,
      placeName: location.placeName,
      formattedAddress: location.formattedAddress,
      latitude: Number(location.latitude),
      longitude: Number(location.longitude),
      googlePlaceId: location.googlePlaceId,
      visitOrder: location.visitOrder,
      note: location.note,
      arrivalTime: location.arrivalTime,
    })),
    notes: memory.notes.map((note) => ({
      id: note.id,
      content: note.content,
      createdAt: note.createdAt.toISOString(),
      author: toContributor(note.author),
    })),
    tags: memory.tags.map((entry) => entry.tag.name),
  };
}

function matchesSearch(memory: MemoryRecord, query: string) {
  if (!query) {
    return true;
  }

  const haystack = [
    memory.title,
    memory.description,
    memory.notes.map((note) => note.content).join(" "),
    memory.tags.join(" "),
    ...memory.locations.flatMap((location) => [
      location.placeName,
      location.formattedAddress,
      location.note,
    ]),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  return haystack.includes(query.toLowerCase());
}

export async function listMemories(filters: DiaryFilters) {
  await io();
  const { diary } = await requireDiaryMember();
  const from = filters.from ? parseDateInput(filters.from) : null;
  const to = filters.to ? parseDateInput(filters.to) : null;

  const memories = await prisma.memory.findMany({
    where: {
      diaryId: diary.id,
      deletedAt: null,
      ...(filters.status !== "ALL" ? { status: filters.status } : {}),
      ...(from || to
        ? {
            eventDate: {
              ...(from ? { gte: from } : {}),
              ...(to ? { lte: to } : {}),
            },
          }
        : {}),
    },
    include: memoryInclude,
    orderBy: [
      { eventDate: filters.order === "oldest" ? "asc" : "desc" },
      { createdAt: filters.order === "oldest" ? "asc" : "desc" },
    ],
  });

  return memories.map(toMemoryRecord).filter((memory) => matchesSearch(memory, filters.q));
}

export async function getMemory(id: string) {
  await io();
  const { diary } = await requireDiaryMember();

  const memory = await prisma.memory.findFirst({
    where: {
      id,
      diaryId: diary.id,
      deletedAt: null,
    },
    include: memoryInclude,
  });

  return memory ? toMemoryRecord(memory) : null;
}

export async function listUpcomingPlans() {
  return listMemories({
    q: "",
    status: "PLANNED",
    range: "all",
    from: "",
    to: "",
    order: "oldest",
  });
}
