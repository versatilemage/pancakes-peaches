export type GoogleMapsApi = {
  Map: new (element: HTMLElement, options: Record<string, unknown>) => {
    fitBounds: (bounds: unknown) => void;
    panTo: (point: { lat: number; lng: number }) => void;
  };
  Marker: new (options: Record<string, unknown>) => {
    addListener: (event: string, handler: () => void) => void;
    setMap: (map: unknown) => void;
  };
  LatLngBounds: new () => {
    extend: (point: { lat: number; lng: number }) => void;
  };
  SymbolPath: { CIRCLE: unknown };
};

declare global {
  interface Window {
    google?: {
      maps: GoogleMapsApi;
    };
    gm_authFailure?: () => void;
  }
}

export function loadGoogleMaps(apiKey: string) {
  if (window.google?.maps) {
    return Promise.resolve();
  }

  const existing = document.querySelector<HTMLScriptElement>("script[data-diary-maps]");
  if (existing) {
    return new Promise<void>((resolve, reject) => {
      existing.addEventListener("load", () => resolve());
      existing.addEventListener("error", () => reject(new Error("Maps failed to load")));
    });
  }

  return new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}`;
    script.async = true;
    script.dataset.diaryMaps = "true";
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Maps failed to load"));
    document.head.appendChild(script);
  });
}
