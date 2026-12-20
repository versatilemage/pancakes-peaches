"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { AlbumLink } from "@/components/memories/album-link";
import { excerpt } from "@/lib/dates";
import { loadGoogleMaps } from "@/lib/google-maps";
import type { MapPlace } from "@/modules/locations/group-visits";

type DiaryMapProps = {
  places: MapPlace[];
  mapsApiKey?: string;
};

type MapInstance = {
  fitBounds: (bounds: unknown) => void;
  panTo: (point: { lat: number; lng: number }) => void;
};

const warmMapStyles = [
  { elementType: "geometry", stylers: [{ color: "#f3ece3" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#6f675f" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#f5f0e8" }] },
  { featureType: "poi", stylers: [{ visibility: "off" }] },
  { featureType: "transit", stylers: [{ visibility: "off" }] },
  { featureType: "road", elementType: "geometry", stylers: [{ color: "#e6d8c8" }] },
  { featureType: "water", elementType: "geometry", stylers: [{ color: "#d9cfc3" }] },
];

export function DiaryMap({ places, mapsApiKey }: DiaryMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<MapInstance | null>(null);
  const boundsRef = useRef<unknown>(null);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [listOpen, setListOpen] = useState(false);
  const [mapError, setMapError] = useState<string | null>(null);
  const selected = places.find((place) => place.key === selectedKey) ?? null;
  const visitCount = useMemo(
    () => places.reduce((total, place) => total + place.visits.length, 0),
    [places],
  );

  useEffect(() => {
    if (!mapsApiKey || !mapRef.current || places.length === 0) {
      return;
    }

    let cancelled = false;
    const markers: Array<{ setMap: (map: unknown) => void }> = [];

    loadGoogleMaps(mapsApiKey)
      .then(() => {
        if (cancelled || !mapRef.current || !window.google?.maps) {
          return;
        }

        const maps = window.google.maps;
        const map = new maps.Map(mapRef.current, {
          center: { lat: places[0].latitude, lng: places[0].longitude },
          zoom: 12,
          disableDefaultUI: true,
          zoomControl: true,
          gestureHandling: "greedy",
          clickableIcons: false,
          styles: warmMapStyles,
        });
        const bounds = new maps.LatLngBounds();
        mapInstance.current = map;
        boundsRef.current = bounds;

        for (const place of places) {
          const plannedOnly = place.visits.every((visit) => visit.status === "PLANNED");
          const marker = new maps.Marker({
            map,
            position: { lat: place.latitude, lng: place.longitude },
            title: `${place.placeName}${plannedOnly ? " (planned)" : ""}`,
            icon: {
              path: maps.SymbolPath.CIRCLE,
              scale: plannedOnly ? 9 : 11,
              fillColor: plannedOnly ? "#9B9B80" : "#813F4B",
              fillOpacity: 1,
              strokeColor: "#fffaf4",
              strokeWeight: 3,
            },
          });
          marker.addListener("click", () => {
            setSelectedKey(place.key);
            setListOpen(false);
            map.panTo({ lat: place.latitude, lng: place.longitude });
          });
          markers.push(marker);
          bounds.extend({ lat: place.latitude, lng: place.longitude });
        }

        map.fitBounds(bounds);
      })
      .catch(() => {
        if (!cancelled) {
          setMapError("The map could not be loaded. You can still browse the list of places.");
        }
      });

    return () => {
      cancelled = true;
      for (const marker of markers) {
        marker.setMap(null);
      }
    };
  }, [mapsApiKey, places]);

  function selectPlace(place: MapPlace) {
    setSelectedKey(place.key);
    setListOpen(false);
    mapInstance.current?.panTo({ lat: place.latitude, lng: place.longitude });
  }

  return (
    <div className="relative h-[calc(100dvh-4.5rem-env(safe-area-inset-bottom))] md:h-[calc(100dvh-8rem)]">
      <div ref={mapRef} className="absolute inset-0 bg-warm-sand/40" />

      {!mapsApiKey ? (
        <div className="absolute inset-0 flex items-end p-5">
          <div className="w-full rounded-2xl bg-paper/95 p-5 shadow-[0_10px_30px_rgba(52,48,45,0.12)]">
            <p className="font-serif text-3xl">Our Map</p>
            <p className="mt-2 text-sm leading-6 text-soft-grey">
              The map needs a Google Maps key. The places list still works.
            </p>
          </div>
        </div>
      ) : null}

      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 p-3 md:p-4">
        <div className="pointer-events-auto mx-auto flex max-w-3xl items-center gap-2">
          <div className="flex-1 rounded-full bg-paper/95 px-4 py-3 shadow-[0_8px_24px_rgba(52,48,45,0.12)]">
            <p className="font-serif text-xl leading-none">Our Map</p>
            <p className="mt-1 text-xs text-soft-grey">
              {places.length} {places.length === 1 ? "place" : "places"} · {visitCount}{" "}
              {visitCount === 1 ? "visit" : "visits"}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              if (boundsRef.current) {
                mapInstance.current?.fitBounds(boundsRef.current);
              }
            }}
            className="rounded-full bg-paper/95 px-4 py-3 text-sm shadow-[0_8px_24px_rgba(52,48,45,0.12)]"
          >
            Recenter
          </button>
        </div>
      </div>

      {mapError ? (
        <p className="absolute inset-x-4 top-24 z-10 rounded-xl bg-paper/95 p-3 text-sm text-deep-wine">
          {mapError}
        </p>
      ) : null}

      <div className="absolute inset-x-0 bottom-0 z-10 p-3 md:p-4">
        {selected ? (
          <PlaceSheet
            place={selected}
            onClose={() => setSelectedKey(null)}
          />
        ) : (
          <div className="mx-auto max-w-3xl rounded-2xl bg-paper/95 shadow-[0_-8px_30px_rgba(52,48,45,0.12)]">
            <button
              type="button"
              className="flex w-full items-center justify-between px-5 py-4 text-left"
              onClick={() => setListOpen((open) => !open)}
            >
              <span>
                <span className="block font-medium">Places</span>
                <span className="text-sm text-soft-grey">
                  Tap a pin, or open the list
                </span>
              </span>
              <span className="text-sm text-deep-wine">{listOpen ? "Hide" : "Show"}</span>
            </button>
            {listOpen ? (
              <ul className="max-h-56 overflow-y-auto border-t border-fine-border px-2 pb-3">
                {places.map((place) => (
                  <li key={place.key}>
                    <button
                      type="button"
                      onClick={() => selectPlace(place)}
                      className="flex w-full items-center justify-between rounded-xl px-3 py-3 text-left hover:bg-warm-sand/50"
                    >
                      <span>
                        <span className="block font-medium">{place.placeName}</span>
                        <span className="text-sm text-soft-grey">
                          {place.visits.length === 1
                            ? "1 visit"
                            : `${place.visits.length} visits`}
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}

function PlaceSheet({
  place,
  onClose,
}: {
  place: MapPlace;
  onClose: () => void;
}) {
  return (
    <aside className="mx-auto max-w-3xl rounded-2xl bg-paper p-5 shadow-[0_-8px_30px_rgba(52,48,45,0.16)]">
      <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-fine-border" />
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-serif text-3xl">{place.placeName}</h2>
          <p className="mt-1 text-sm text-soft-grey">
            {place.visits.length === 1
              ? "1 visit"
              : `${place.visits.length} visits`}
          </p>
        </div>
        <button type="button" onClick={onClose} className="text-sm text-soft-grey">
          Close
        </button>
      </div>

      {place.visits.length === 1 ? (
        <SingleVisitPreview visit={place.visits[0]} />
      ) : (
        <ul className="mt-4 flex max-h-56 flex-col gap-3 overflow-y-auto">
          {place.visits.map((visit) => (
            <li key={visit.memoryId} className="border-t border-fine-border pt-3">
              <p className="text-sm text-soft-grey">
                {visit.eventDate}
                {visit.status === "PLANNED" ? " · Planned" : " · Completed"}
              </p>
              <Link
                href={`/memories/${visit.memoryId}`}
                className="mt-1 inline-block font-serif text-2xl hover:text-deep-wine"
              >
                {visit.title}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </aside>
  );
}

function SingleVisitPreview({ visit }: { visit: MapPlace["visits"][number] }) {
  return (
    <div className="mt-3">
      <p className="text-sm text-soft-grey">
        {visit.eventDate}
        {visit.status === "PLANNED" ? " · Planned" : ""}
      </p>
      <p className="mt-1 font-serif text-2xl">{visit.title}</p>
      {excerpt(visit.excerpt) ? (
        <p className="mt-3 leading-7">{excerpt(visit.excerpt)}</p>
      ) : null}
      <div className="mt-5 flex flex-wrap gap-3">
        <Link
          href={`/memories/${visit.memoryId}`}
          className="inline-flex min-h-11 items-center rounded-sm bg-deep-wine px-4 text-sm text-paper"
        >
          Open this memory
        </Link>
        {visit.albumUrl ? <AlbumLink href={visit.albumUrl} /> : null}
      </div>
    </div>
  );
}
