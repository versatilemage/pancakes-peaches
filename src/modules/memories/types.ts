import type { CompanionId } from "@/lib/companion-labels";

export type MemoryStatus = "PLANNED" | "COMPLETED";

export type MemoryLocationInput = {
  placeName: string;
  formattedAddress?: string | null;
  latitude: number;
  longitude: number;
  googlePlaceId?: string | null;
  note?: string | null;
  arrivalTime?: string | null;
};

export type MemoryContributor = {
  id: string;
  displayName: string;
  companion: CompanionId | null;
};

export type MemoryLocation = {
  id: string;
  placeName: string;
  formattedAddress: string | null;
  latitude: number;
  longitude: number;
  googlePlaceId: string | null;
  visitOrder: number;
  note: string | null;
  arrivalTime: string | null;
};

export type MemoryNote = {
  id: string;
  content: string;
  author: MemoryContributor;
  createdAt: string;
};

export type MemoryRecord = {
  id: string;
  title: string;
  description: string | null;
  eventDate: string;
  startTime: string | null;
  status: MemoryStatus;
  googlePhotosAlbumUrl: string | null;
  createdAt: string;
  updatedAt: string;
  createdBy: MemoryContributor;
  updatedBy: MemoryContributor;
  locations: MemoryLocation[];
  notes: MemoryNote[];
  tags: string[];
};

export type DiaryFilters = {
  q: string;
  status: "ALL" | MemoryStatus;
  range: "all" | "this-year" | "previous-year" | "custom";
  from: string;
  to: string;
  order: "newest" | "oldest";
};

export type MemoryFormState = {
  error?: string;
  fieldErrors?: Record<string, string>;
};
