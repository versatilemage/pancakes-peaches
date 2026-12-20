import { MemoryEditor } from "@/components/memories/memory-editor";
import { todayInTimeZone } from "@/lib/dates";
import { requireDiaryMember } from "@/lib/dal";
import { isPlacesConfigured } from "@/modules/locations/places";
import { createMemory } from "@/modules/memories/actions";

export default async function NewMemoryPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { diary } = await requireDiaryMember();
  const params = await searchParams;
  const defaultStatus = params.status === "planned" ? "PLANNED" : "COMPLETED";

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8">
      <header>
        <h1 className="font-serif text-4xl">
          {defaultStatus === "PLANNED" ? "Plan a date" : "Add a memory"}
        </h1>
        <p className="mt-3 max-w-xl text-base leading-7 text-soft-grey">
          Write the day the way you would keep it in a journal: when it
          happened, where you went, and the story you want to remember.
        </p>
      </header>
      <MemoryEditor
        action={createMemory}
        placesEnabled={isPlacesConfigured()}
        mapsApiKey={process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}
        defaultDate={todayInTimeZone(diary.timezone)}
        defaultStatus={defaultStatus}
      />
    </div>
  );
}
