import { NextResponse } from "next/server";
import { requireDiaryMember } from "@/lib/dal";
import { isPlacesConfigured, searchPlaces } from "@/modules/locations/places";

export async function GET(request: Request) {
  await requireDiaryMember();

  if (!isPlacesConfigured()) {
    return NextResponse.json(
      { error: "Place search is not configured yet.", suggestions: [] },
      { status: 503 },
    );
  }

  const query = new URL(request.url).searchParams.get("q")?.trim() ?? "";
  if (query.length < 2) {
    return NextResponse.json({ suggestions: [] });
  }

  try {
    const suggestions = await searchPlaces(query);
    return NextResponse.json({ suggestions });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Place search is unavailable just now.",
        suggestions: [],
      },
      { status: 502 },
    );
  }
}
