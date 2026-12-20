import { NextResponse } from "next/server";
import { requireDiaryMember } from "@/lib/dal";
import { getPlaceDetails, isPlacesConfigured } from "@/modules/locations/places";

export async function GET(request: Request) {
  await requireDiaryMember();

  if (!isPlacesConfigured()) {
    return NextResponse.json(
      { error: "Place search is not configured yet." },
      { status: 503 },
    );
  }

  const placeId = new URL(request.url).searchParams.get("placeId")?.trim() ?? "";
  if (!placeId) {
    return NextResponse.json({ error: "Choose a place from the suggestions." }, { status: 400 });
  }

  try {
    const place = await getPlaceDetails(placeId);
    return NextResponse.json({ place });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "That place could not be loaded.",
      },
      { status: 502 },
    );
  }
}
