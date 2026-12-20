import { DiaryFiltersForm } from "@/components/filters/diary-filters";
import { EmptyState } from "@/components/empty-state";
import { AlbumLink } from "@/components/memories/album-link";
import { formatMonthYear, parseDateInput } from "@/lib/dates";
import { requireDiaryMember } from "@/lib/dal";
import { parseDiaryFilters } from "@/modules/memories/filters";
import { listMemories } from "@/modules/memories/queries";
import type { MemoryRecord } from "@/modules/memories/types";
import Link from "next/link";

function groupByMonth(memories: MemoryRecord[]) {
  const groups: Array<{ label: string; memories: MemoryRecord[] }> = [];

  for (const memory of memories) {
    const date = parseDateInput(memory.eventDate);
    const label = date ? formatMonthYear(date) : memory.eventDate;
    const current = groups.at(-1);
    if (current?.label === label) {
      current.memories.push(memory);
    } else {
      groups.push({ label, memories: [memory] });
    }
  }

  return groups;
}

export default async function PhotographsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { diary } = await requireDiaryMember();
  const filters = parseDiaryFilters(await searchParams, diary.timezone);
  const memories = await listMemories(filters);
  const withAlbums = memories.filter((memory) => memory.googlePhotosAlbumUrl);
  const withoutAlbums = memories.filter((memory) => !memory.googlePhotosAlbumUrl);
  const groups = groupByMonth(withAlbums);

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8">
      <header>
        <h1 className="font-serif text-4xl">Photographs</h1>
        <p className="mt-3 max-w-xl text-base leading-7 text-soft-grey">
          An index of the days that have a Google Photos album. The pictures
          themselves stay in Google Photos.
        </p>
      </header>
      <DiaryFiltersForm action="/photographs" filters={filters} />
      {withAlbums.length === 0 ? (
        <EmptyState
          title="No albums linked yet"
          body="When a memory has a Google Photos album link, it will be listed here so you can open the photographs."
        />
      ) : (
        groups.map((group) => (
          <section key={group.label}>
            <h2 className="font-serif text-3xl">{group.label}</h2>
            <ul className="mt-4 flex flex-col gap-6">
              {group.memories.map((memory) => (
                <li key={memory.id} className="border-b border-fine-border pb-6">
                  <p className="text-sm text-soft-grey">{memory.eventDate}</p>
                  <h3 className="mt-2 font-serif text-3xl">
                    <Link href={`/memories/${memory.id}`}>{memory.title}</Link>
                  </h3>
                  {memory.locations.length > 0 ? (
                    <p className="mt-2 text-sm text-soft-grey">
                      {memory.locations.map((location) => location.placeName).join(" · ")}
                    </p>
                  ) : null}
                  {memory.googlePhotosAlbumUrl ? (
                    <div className="mt-4">
                      <AlbumLink href={memory.googlePhotosAlbumUrl} />
                    </div>
                  ) : null}
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
      {withoutAlbums.length > 0 ? (
        <section>
          <h2 className="font-serif text-3xl">Days without an album yet</h2>
          <ul className="mt-4 flex flex-col gap-2 text-sm text-soft-grey">
            {withoutAlbums.map((memory) => (
              <li key={memory.id}>
                <Link href={`/memories/${memory.id}`} className="hover:text-deep-wine">
                  {memory.eventDate} · {memory.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
