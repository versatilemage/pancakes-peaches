import { parseDateInput } from "@/lib/dates";
import { parseGooglePhotosAlbumUrl } from "@/modules/google-photos-links/validate";
import type { MemoryLocationInput, MemoryStatus } from "@/modules/memories/types";

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

export type ParsedMemoryInput = {
  title: string;
  description: string | null;
  eventDate: Date;
  startTime: string | null;
  status: MemoryStatus;
  googlePhotosAlbumUrl: string | null;
  notes: string | null;
  tags: string[];
  locations: MemoryLocationInput[];
};

function asString(value: FormDataEntryValue | null) {
  return typeof value === "string" ? value.trim() : "";
}

function parseLocations(raw: string): MemoryLocationInput[] | { error: string } {
  if (!raw) {
    return [];
  }

  let parsed: unknown;

  try {
    parsed = JSON.parse(raw);
  } catch {
    return { error: "The places on this memory could not be read. Try adding them again." };
  }

  if (!Array.isArray(parsed)) {
    return { error: "The places on this memory could not be read. Try adding them again." };
  }

  const locations: MemoryLocationInput[] = [];

  for (const item of parsed) {
    if (!item || typeof item !== "object") {
      return { error: "Each place needs a name and a position on the map." };
    }

    const record = item as Record<string, unknown>;
    const placeName = typeof record.placeName === "string" ? record.placeName.trim() : "";
    const latitude = Number(record.latitude);
    const longitude = Number(record.longitude);

    if (!placeName) {
      return { error: "Each place needs a name." };
    }

    if (
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      latitude < -90 ||
      latitude > 90 ||
      longitude < -180 ||
      longitude > 180
    ) {
      return { error: `Add a valid map position for ${placeName}.` };
    }

    const arrivalTime =
      typeof record.arrivalTime === "string" && record.arrivalTime.trim()
        ? record.arrivalTime.trim()
        : null;

    if (arrivalTime && !TIME_PATTERN.test(arrivalTime)) {
      return { error: `Use a 24-hour time for ${placeName}, such as 18:30.` };
    }

    locations.push({
      placeName,
      formattedAddress:
        typeof record.formattedAddress === "string" && record.formattedAddress.trim()
          ? record.formattedAddress.trim()
          : null,
      latitude,
      longitude,
      googlePlaceId:
        typeof record.googlePlaceId === "string" && record.googlePlaceId.trim()
          ? record.googlePlaceId.trim()
          : null,
      note:
        typeof record.note === "string" && record.note.trim()
          ? record.note.trim()
          : null,
      arrivalTime,
    });
  }

  return locations;
}

export function parseMemoryForm(formData: FormData):
  | { ok: true; data: ParsedMemoryInput }
  | { ok: false; error: string; fieldErrors?: Record<string, string> } {
  const title = asString(formData.get("title"));
  const description = asString(formData.get("description"));
  const eventDateValue = asString(formData.get("eventDate"));
  const startTime = asString(formData.get("startTime"));
  const statusValue = asString(formData.get("status"));
  const albumValue = asString(formData.get("googlePhotosAlbumUrl"));
  const notes = asString(formData.get("notes"));
  const tagsValue = asString(formData.get("tags"));
  const locationsValue = asString(formData.get("locations"));

  const fieldErrors: Record<string, string> = {};

  if (!title) {
    fieldErrors.title = "Give this memory a short title.";
  } else if (title.length > 120) {
    fieldErrors.title = "Keep the title under 120 characters.";
  }

  const eventDate = parseDateInput(eventDateValue);
  if (!eventDate) {
    fieldErrors.eventDate = "Choose the date of this day.";
  }

  if (statusValue !== "PLANNED" && statusValue !== "COMPLETED") {
    fieldErrors.status = "Choose whether this is a plan or a completed memory.";
  }

  if (startTime && !TIME_PATTERN.test(startTime)) {
    fieldErrors.startTime = "Use a 24-hour time, such as 18:30.";
  }

  const album = parseGooglePhotosAlbumUrl(albumValue);
  if (!album.ok) {
    fieldErrors.googlePhotosAlbumUrl = album.error;
  }

  const locations = parseLocations(locationsValue);
  if ("error" in locations) {
    fieldErrors.locations = locations.error;
  }

  if (Object.keys(fieldErrors).length > 0) {
    return {
      ok: false,
      error: "A few details still need attention before this can be saved.",
      fieldErrors,
    };
  }

  const tags = tagsValue
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean)
    .slice(0, 12);

  return {
    ok: true,
    data: {
      title,
      description: description || null,
      eventDate: eventDate!,
      startTime: startTime || null,
      status: statusValue as MemoryStatus,
      googlePhotosAlbumUrl: album.ok ? album.url : null,
      notes: notes || null,
      tags,
      locations: Array.isArray(locations) ? locations : [],
    },
  };
}
