"use client";

import { useActionState, useEffect, useMemo, useState } from "react";
import { PlacePreviewMap } from "@/components/map/place-preview-map";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type {
  MemoryFormState,
  MemoryLocationInput,
  MemoryRecord,
  MemoryStatus,
} from "@/modules/memories/types";

type PlaceSuggestion = {
  placeId: string;
  primaryText: string;
  secondaryText: string;
};

type MemoryEditorProps = {
  action: (
    state: MemoryFormState,
    formData: FormData,
  ) => Promise<MemoryFormState>;
  placesEnabled: boolean;
  mapsApiKey?: string;
  memory?: MemoryRecord;
  defaultDate: string;
  defaultStatus?: MemoryStatus;
};

type DraftLocation = MemoryLocationInput & { key: string };

const emptyState: MemoryFormState = {};

function locationKey() {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function MemoryEditor({
  action,
  placesEnabled,
  mapsApiKey,
  memory,
  defaultDate,
  defaultStatus = "COMPLETED",
}: MemoryEditorProps) {
  const [state, formAction, pending] = useActionState(action, emptyState);
  const draftKey = memory ? `memory-draft-${memory.id}` : "memory-draft-new";
  const [title, setTitle] = useState(memory?.title ?? "");
  const [eventDate, setEventDate] = useState(memory?.eventDate ?? defaultDate);
  const [status, setStatus] = useState<MemoryStatus>(
    memory?.status ?? defaultStatus,
  );
  const [startTime, setStartTime] = useState(memory?.startTime ?? "");
  const [description, setDescription] = useState(memory?.description ?? "");
  const [notes, setNotes] = useState(memory?.notes[0]?.content ?? "");
  const [tags, setTags] = useState(memory?.tags.join(", ") ?? "");
  const [albumUrl, setAlbumUrl] = useState(memory?.googlePhotosAlbumUrl ?? "");
  const [locations, setLocations] = useState<DraftLocation[]>(
    memory?.locations.map((location) => ({
      key: location.id,
      placeName: location.placeName,
      formattedAddress: location.formattedAddress,
      latitude: location.latitude,
      longitude: location.longitude,
      googlePlaceId: location.googlePlaceId,
      note: location.note,
      arrivalTime: location.arrivalTime,
    })) ?? [],
  );
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>([]);
  const [searchingPlaces, setSearchingPlaces] = useState(false);
  const [placeError, setPlaceError] = useState<string | null>(null);
  const [manualName, setManualName] = useState("");
  const [manualLat, setManualLat] = useState("");
  const [manualLng, setManualLng] = useState("");
  const [draftReady, setDraftReady] = useState(Boolean(memory));

  useEffect(() => {
    if (memory) {
      return;
    }

    const raw = window.localStorage.getItem(draftKey);
    const timeout = window.setTimeout(() => {
      if (raw) {
        try {
          const draft = JSON.parse(raw) as {
            title?: string;
            eventDate?: string;
            status?: MemoryStatus;
            startTime?: string;
            description?: string;
            notes?: string;
            tags?: string;
            albumUrl?: string;
            locations?: DraftLocation[];
          };
          setTitle(draft.title ?? "");
          setEventDate(draft.eventDate ?? defaultDate);
          setStatus(draft.status ?? defaultStatus);
          setStartTime(draft.startTime ?? "");
          setDescription(draft.description ?? "");
          setNotes(draft.notes ?? "");
          setTags(draft.tags ?? "");
          setAlbumUrl(draft.albumUrl ?? "");
          setLocations(draft.locations ?? []);
        } catch {
          window.localStorage.removeItem(draftKey);
        }
      }
      setDraftReady(true);
    }, 0);

    return () => window.clearTimeout(timeout);
  }, [defaultDate, defaultStatus, draftKey, memory]);

  useEffect(() => {
    if (memory || !draftReady) {
      return;
    }

    window.localStorage.setItem(
      draftKey,
      JSON.stringify({
        title,
        eventDate,
        status,
        startTime,
        description,
        notes,
        tags,
        albumUrl,
        locations,
      }),
    );
  }, [
    albumUrl,
    description,
    draftKey,
    draftReady,
    eventDate,
    locations,
    memory,
    notes,
    startTime,
    status,
    tags,
    title,
  ]);

  const canSearchPlaces = placesEnabled && query.trim().length >= 2;

  async function searchPlaces() {
    if (!canSearchPlaces || searchingPlaces) {
      return;
    }

    setSearchingPlaces(true);
    setPlaceError(null);

    try {
      const response = await fetch(
        `/api/places/autocomplete?q=${encodeURIComponent(query.trim())}`,
      );
      const payload = (await response.json()) as {
        suggestions?: PlaceSuggestion[];
        error?: string;
      };
      setSuggestions(payload.suggestions ?? []);
      setPlaceError(
        payload.error ??
          (payload.suggestions?.length ? null : "No places matched that search."),
      );
    } catch {
      setSuggestions([]);
      setPlaceError("Place search is unavailable just now.");
    } finally {
      setSearchingPlaces(false);
    }
  }

  const locationsJson = useMemo(
    () =>
      JSON.stringify(
        locations.map((location) => ({
          placeName: location.placeName,
          formattedAddress: location.formattedAddress,
          latitude: location.latitude,
          longitude: location.longitude,
          googlePlaceId: location.googlePlaceId,
          note: location.note,
          arrivalTime: location.arrivalTime,
        })),
      ),
    [locations],
  );

  async function addSuggestion(suggestion: PlaceSuggestion) {
    setPlaceError(null);
    const response = await fetch(
      `/api/places/details?placeId=${encodeURIComponent(suggestion.placeId)}`,
    );
    const payload = (await response.json()) as {
      place?: MemoryLocationInput;
      error?: string;
    };

    if (!payload.place) {
      setPlaceError(payload.error ?? "That place could not be added.");
      return;
    }

    setLocations((current) => [
      ...current,
      { ...payload.place!, key: locationKey() },
    ]);
    setQuery("");
    setSuggestions([]);
  }

  function addManualPlace() {
    const latitude = Number(manualLat);
    const longitude = Number(manualLng);

    if (!manualName.trim()) {
      setPlaceError("Give the place a name.");
      return;
    }

    if (
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      latitude < -90 ||
      latitude > 90 ||
      longitude < -180 ||
      longitude > 180
    ) {
      setPlaceError("Add a latitude and longitude for a place that search cannot find.");
      return;
    }

    setLocations((current) => [
      ...current,
      {
        key: locationKey(),
        placeName: manualName.trim(),
        formattedAddress: null,
        latitude,
        longitude,
        googlePlaceId: null,
        note: null,
        arrivalTime: null,
      },
    ]);
    setManualName("");
    setManualLat("");
    setManualLng("");
    setPlaceError(null);
  }

  function moveLocation(index: number, direction: -1 | 1) {
    setLocations((current) => {
      const next = [...current];
      const target = index + direction;
      if (target < 0 || target >= next.length) {
        return current;
      }
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return next;
    });
  }

  const previewPlaces = useMemo(
    () =>
      locations.map((location) => ({
        placeName: location.placeName,
        latitude: location.latitude,
        longitude: location.longitude,
      })),
    [locations],
  );

  return (
    <form
      action={formAction}
      className="flex flex-col gap-10"
      onSubmit={() => {
        window.localStorage.removeItem(draftKey);
      }}
    >
      <input type="hidden" name="locations" value={locationsJson} />

      <section className="flex flex-col gap-4">
        <h2 className="font-serif text-3xl">When</h2>
        <Input
          label="Title"
          name="title"
          required
          value={title}
          onChange={(event) => setTitle(event.target.value)}
        />
        {state.fieldErrors?.title ? (
          <p className="text-sm text-deep-wine">{state.fieldErrors.title}</p>
        ) : null}
        <Input
          label="Event date"
          name="eventDate"
          type="date"
          required
          value={eventDate}
          onChange={(event) => setEventDate(event.target.value)}
        />
        <fieldset className="flex flex-col gap-2 text-sm">
          <legend>Status</legend>
          <label className="flex items-center gap-2">
            <input
              type="radio"
              name="status"
              value="COMPLETED"
              checked={status === "COMPLETED"}
              onChange={() => setStatus("COMPLETED")}
            />
            Completed
          </label>
          <label className="flex items-center gap-2">
            <input
              type="radio"
              name="status"
              value="PLANNED"
              checked={status === "PLANNED"}
              onChange={() => setStatus("PLANNED")}
            />
            Planned
          </label>
        </fieldset>
        <Input
          label="Start time (optional)"
          name="startTime"
          type="time"
          value={startTime}
          onChange={(event) => setStartTime(event.target.value)}
        />
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="font-serif text-3xl">Where</h2>
        <p className="text-sm leading-6 text-soft-grey">
          A memory can hold more than one place. Put them in the order of the
          day. You can also save this page without a location.
        </p>
        {placesEnabled ? (
          <div className="flex flex-col gap-2">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
              <div className="flex-1">
                <Input
                  label="Search for a place"
                  name="placeSearch"
                  value={query}
                  onChange={(event) => {
                    setQuery(event.target.value);
                    setSuggestions([]);
                    setPlaceError(null);
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      void searchPlaces();
                    }
                  }}
                  placeholder="A café, beach, station, or street"
                />
              </div>
              <Button
                type="button"
                variant="secondary"
                disabled={!canSearchPlaces || searchingPlaces}
                onClick={() => void searchPlaces()}
              >
                {searchingPlaces ? "Searching…" : "Search"}
              </Button>
            </div>
            <p className="text-sm leading-6 text-soft-grey">
              Type the place, then press Search. Google is only asked after you
              search.
            </p>
            {suggestions.length > 0 ? (
              <ul className="border border-fine-border bg-paper">
                {suggestions.map((suggestion) => (
                  <li key={suggestion.placeId}>
                    <button
                      type="button"
                      className="flex w-full flex-col items-start px-3 py-3 text-left hover:bg-warm-sand/60"
                      onClick={() => addSuggestion(suggestion)}
                    >
                      <span>{suggestion.primaryText}</span>
                      {suggestion.secondaryText ? (
                        <span className="text-sm text-soft-grey">
                          {suggestion.secondaryText}
                        </span>
                      ) : null}
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        ) : (
          <p className="text-sm leading-6 text-soft-grey">
            Place search will appear here once a Google Places key is added on
            the server. Until then, you can still pin a place by hand.
          </p>
        )}

        <div className="grid gap-3 sm:grid-cols-3">
          <Input
            label="Place name"
            name="manualPlaceName"
            value={manualName}
            onChange={(event) => setManualName(event.target.value)}
          />
          <Input
            label="Latitude"
            name="manualLatitude"
            value={manualLat}
            onChange={(event) => setManualLat(event.target.value)}
          />
          <Input
            label="Longitude"
            name="manualLongitude"
            value={manualLng}
            onChange={(event) => setManualLng(event.target.value)}
          />
        </div>
        <Button type="button" variant="secondary" onClick={addManualPlace}>
          Add this place
        </Button>
        {placeError || state.fieldErrors?.locations ? (
          <p className="text-sm text-deep-wine">
            {placeError ?? state.fieldErrors?.locations}
          </p>
        ) : null}

        {locations.length > 0 ? (
          <ol className="flex flex-col gap-3">
            {locations.map((location, index) => (
              <li
                key={location.key}
                className="border border-fine-border bg-warm-sand/30 p-4"
              >
                <p className="font-medium">
                  {index + 1}. {location.placeName}
                </p>
                {location.formattedAddress ? (
                  <p className="mt-1 text-sm text-soft-grey">
                    {location.formattedAddress}
                  </p>
                ) : null}
                <p className="mt-1 text-sm text-soft-grey">
                  {location.latitude.toFixed(5)}, {location.longitude.toFixed(5)}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => moveLocation(index, -1)}
                  >
                    Move up
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => moveLocation(index, 1)}
                  >
                    Move down
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() =>
                      setLocations((current) =>
                        current.filter((item) => item.key !== location.key),
                      )
                    }
                  >
                    Remove
                  </Button>
                </div>
              </li>
            ))}
          </ol>
        ) : null}

        {mapsApiKey && previewPlaces.length > 0 ? (
          <PlacePreviewMap places={previewPlaces} mapsApiKey={mapsApiKey} />
        ) : null}
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="font-serif text-3xl">Google Photos album</h2>
        <p className="text-sm leading-6 text-soft-grey">
          Create a shared album in Google Photos for this outing, invite the
          other person directly, keep Link sharing off, then paste the album
          link here. The photographs stay in Google Photos.
        </p>
        <Input
          label="Link our Google Photos album"
          name="googlePhotosAlbumUrl"
          type="url"
          value={albumUrl}
          onChange={(event) => setAlbumUrl(event.target.value)}
          placeholder="https://photos.app.goo.gl/..."
        />
        {state.fieldErrors?.googlePhotosAlbumUrl ? (
          <p className="text-sm text-deep-wine">
            {state.fieldErrors.googlePhotosAlbumUrl}
          </p>
        ) : null}
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="font-serif text-3xl">The story</h2>
        <p className="font-hand text-xl text-muted-rose">
          What did we do? What made this day special? What was our favourite
          moment? Is there a little detail we might forget?
        </p>
        <Textarea
          label="The story of this day"
          name="description"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
        />
        <Textarea
          label="Notes"
          name="notes"
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
        />
        <Input
          label="Tags"
          name="tags"
          value={tags}
          onChange={(event) => setTags(event.target.value)}
          placeholder="beach, café, trip"
        />
      </section>

      {state.error ? (
        <p className="text-sm text-deep-wine" role="alert">
          {state.error}
        </p>
      ) : null}

      <Button type="submit" disabled={pending} className="self-start">
        {pending
          ? "Saving…"
          : status === "PLANNED"
            ? "Save our plan"
            : "Save this memory"}
      </Button>
    </form>
  );
}
