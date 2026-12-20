"use client";

import { useEffect, useRef, useState } from "react";
import { loadGoogleMaps } from "@/lib/google-maps";

type PreviewPlace = {
  placeName: string;
  latitude: number;
  longitude: number;
};

export function PlacePreviewMap({
  places,
  mapsApiKey,
}: {
  places: PreviewPlace[];
  mapsApiKey: string;
}) {
  const mapRef = useRef<HTMLDivElement>(null);
  const [mapError, setMapError] = useState<string | null>(null);

  useEffect(() => {
    if (!mapRef.current || places.length === 0) {
      return;
    }

    let cancelled = false;
    const markers: Array<{ setMap: (map: unknown) => void }> = [];
    const previousAuthFailure = window.gm_authFailure;

    window.gm_authFailure = () => {
      if (!cancelled) {
        setMapError("The map could not be loaded with this Google Maps key.");
      }
    };

    loadGoogleMaps(mapsApiKey)
      .then(() => {
        if (cancelled || !mapRef.current || !window.google?.maps) {
          return;
        }

        const maps = window.google.maps;
        const map = new maps.Map(mapRef.current, {
          center: { lat: places[0].latitude, lng: places[0].longitude },
          zoom: 14,
          disableDefaultUI: true,
          zoomControl: true,
          gestureHandling: "cooperative",
          clickableIcons: false,
        });
        const bounds = new maps.LatLngBounds();

        for (const place of places) {
          const marker = new maps.Marker({
            map,
            position: { lat: place.latitude, lng: place.longitude },
            title: place.placeName,
            icon: {
              path: maps.SymbolPath.CIRCLE,
              scale: 10,
              fillColor: "#813F4B",
              fillOpacity: 1,
              strokeColor: "#fffaf4",
              strokeWeight: 3,
            },
          });
          markers.push(marker);
          bounds.extend({ lat: place.latitude, lng: place.longitude });
        }

        if (places.length > 1) {
          map.fitBounds(bounds);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setMapError("The map preview could not be loaded.");
        }
      });

    return () => {
      cancelled = true;
      window.gm_authFailure = previousAuthFailure;
      for (const marker of markers) {
        marker.setMap(null);
      }
    };
  }, [mapsApiKey, places]);

  return (
    <div className="relative h-56 w-full border border-fine-border bg-warm-sand/40">
      <div ref={mapRef} className="absolute inset-0" />
      {mapError ? (
        <p className="absolute inset-x-0 bottom-0 bg-paper/95 px-3 py-2 text-sm text-deep-wine">
          {mapError}
        </p>
      ) : null}
    </div>
  );
}
