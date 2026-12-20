import type { MemoryRecord, MemoryStatus } from "@/modules/memories/types";

export type MapVisit = {
  memoryId: string;
  title: string;
  eventDate: string;
  status: MemoryStatus;
  excerpt: string | null;
  albumUrl: string | null;
  placeName: string;
  latitude: number;
  longitude: number;
};

export type MapPlace = {
  key: string;
  placeName: string;
  latitude: number;
  longitude: number;
  visits: MapVisit[];
};

function placeKey(location: MemoryRecord["locations"][number]) {
  if (location.googlePlaceId) {
    return `place:${location.googlePlaceId}`;
  }

  return `manual:${location.placeName.trim().toLowerCase()}|${location.latitude.toFixed(6)}|${location.longitude.toFixed(6)}`;
}

export function groupMapPlaces(memories: MemoryRecord[]): MapPlace[] {
  const places = new Map<string, MapPlace>();

  for (const memory of memories) {
    for (const location of memory.locations) {
      const key = placeKey(location);
      const visit: MapVisit = {
        memoryId: memory.id,
        title: memory.title,
        eventDate: memory.eventDate,
        status: memory.status,
        excerpt: memory.description,
        albumUrl: memory.googlePhotosAlbumUrl,
        placeName: location.placeName,
        latitude: location.latitude,
        longitude: location.longitude,
      };

      const existing = places.get(key);
      if (existing) {
        if (!existing.visits.some((item) => item.memoryId === memory.id)) {
          existing.visits.push(visit);
        }
        continue;
      }

      places.set(key, {
        key,
        placeName: location.placeName,
        latitude: location.latitude,
        longitude: location.longitude,
        visits: [visit],
      });
    }
  }

  return [...places.values()].map((place) => ({
    ...place,
    visits: place.visits.sort((a, b) => b.eventDate.localeCompare(a.eventDate)),
  }));
}
