import "server-only";

export function isPlacesConfigured() {
  return Boolean(process.env.GOOGLE_PLACES_API_KEY);
}

type AutocompleteSuggestion = {
  placeId: string;
  primaryText: string;
  secondaryText: string;
};

async function placesErrorMessage(response: Response, fallback: string) {
  try {
    const payload = (await response.json()) as {
      error?: { message?: string; status?: string };
    };
    const message = payload.error?.message ?? "";
    if (message.includes("not activated") || payload.error?.status === "PERMISSION_DENIED") {
      return "Place search is blocked because Places API (New) is not enabled for this Google Cloud project.";
    }
  } catch {
    // Keep the fallback when Google does not return JSON.
  }

  return fallback;
}

export async function searchPlaces(query: string): Promise<AutocompleteSuggestion[]> {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  if (!apiKey) {
    return [];
  }

  const response = await fetch("https://places.googleapis.com/v1/places:autocomplete", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": apiKey,
    },
    body: JSON.stringify({
      input: query,
    }),
  });

  if (!response.ok) {
    throw new Error(await placesErrorMessage(response, "Place search is unavailable just now."));
  }

  const payload = (await response.json()) as {
    suggestions?: Array<{
      placePrediction?: {
        placeId?: string;
        structuredFormat?: {
          mainText?: { text?: string };
          secondaryText?: { text?: string };
        };
        text?: { text?: string };
      };
    }>;
  };

  return (payload.suggestions ?? [])
    .map((suggestion) => {
      const prediction = suggestion.placePrediction;
      if (!prediction?.placeId) {
        return null;
      }

      return {
        placeId: prediction.placeId,
        primaryText:
          prediction.structuredFormat?.mainText?.text ??
          prediction.text?.text ??
          "Unnamed place",
        secondaryText: prediction.structuredFormat?.secondaryText?.text ?? "",
      };
    })
    .filter((item): item is AutocompleteSuggestion => Boolean(item));
}

export async function getPlaceDetails(placeId: string) {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  if (!apiKey) {
    throw new Error("Place search is not configured.");
  }

  const response = await fetch(
    `https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}`,
    {
      headers: {
        "X-Goog-Api-Key": apiKey,
        "X-Goog-FieldMask": "id,displayName,formattedAddress,location",
      },
    },
  );

  if (!response.ok) {
    throw new Error(await placesErrorMessage(response, "That place could not be loaded."));
  }

  const payload = (await response.json()) as {
    id?: string;
    displayName?: { text?: string };
    formattedAddress?: string;
    location?: { latitude?: number; longitude?: number };
  };

  if (
    !payload.displayName?.text ||
    payload.location?.latitude == null ||
    payload.location?.longitude == null
  ) {
    throw new Error("That place is missing a map position.");
  }

  return {
    placeName: payload.displayName.text,
    formattedAddress: payload.formattedAddress ?? null,
    latitude: payload.location.latitude,
    longitude: payload.location.longitude,
    googlePlaceId: payload.id ?? placeId,
  };
}
