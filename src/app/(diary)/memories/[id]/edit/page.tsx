import { notFound } from "next/navigation";
import { MemoryEditor } from "@/components/memories/memory-editor";
import { todayInTimeZone } from "@/lib/dates";
import { requireDiaryMember } from "@/lib/dal";
import { isPlacesConfigured } from "@/modules/locations/places";
import { updateMemory } from "@/modules/memories/actions";
import { getMemory } from "@/modules/memories/queries";

export default async function EditMemoryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { diary } = await requireDiaryMember();
  const { id } = await params;
  const memory = await getMemory(id);

  if (!memory) {
    notFound();
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8">
      <header>
        <h1 className="font-serif text-4xl">Edit this memory</h1>
        <p className="mt-3 max-w-xl text-base leading-7 text-soft-grey">
          Correct a date, add a place, or finish the story of this day.
        </p>
      </header>
      <MemoryEditor
        action={updateMemory.bind(null, memory.id)}
        placesEnabled={isPlacesConfigured()}
        mapsApiKey={process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}
        memory={memory}
        defaultDate={todayInTimeZone(diary.timezone)}
      />
    </div>
  );
}
