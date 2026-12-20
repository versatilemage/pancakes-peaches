import { DiaryFiltersForm } from "@/components/filters/diary-filters";
import { EmptyState } from "@/components/empty-state";
import { DiaryMap } from "@/components/map/diary-map";
import { requireDiaryMember } from "@/lib/dal";
import { groupMapPlaces } from "@/modules/locations/group-visits";
import { parseDiaryFilters } from "@/modules/memories/filters";
import { listMemories } from "@/modules/memories/queries";

export default async function MapPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { diary } = await requireDiaryMember();
  const filters = parseDiaryFilters(await searchParams, diary.timezone);
  const memories = await listMemories(filters);
  const places = groupMapPlaces(memories);

  return (
    <div className="relative">
      <div className="hidden md:mb-6 md:block">
        <header className="mb-6">
          <h1 className="font-serif text-4xl">Our Map</h1>
          <p className="mt-3 max-w-xl text-base leading-7 text-soft-grey">
            Places you have been, and places you still hope to go.
          </p>
        </header>
        <DiaryFiltersForm action="/map" filters={filters} />
      </div>
      {places.length === 0 ? (
        <div className="px-4 py-24 md:px-0">
          <EmptyState
            title="No places on the map yet"
            body="When a memory includes a place, it will appear here. If you return to the same place on another date, you will be able to choose which visit to open."
          />
        </div>
      ) : (
        <>
          <div className="absolute inset-x-3 top-[5.6rem] z-20 md:hidden">
            <DiaryFiltersForm action="/map" filters={filters} />
          </div>
          <DiaryMap
            places={places}
            mapsApiKey={process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}
          />
        </>
      )}
    </div>
  );
}
