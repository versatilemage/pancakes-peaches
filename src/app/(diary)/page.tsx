import Link from "next/link";
import { DiaryFiltersForm } from "@/components/filters/diary-filters";
import { EmptyState } from "@/components/empty-state";
import { MemoryCard } from "@/components/memories/memory-card";
import { formatMonthYear, parseDateInput } from "@/lib/dates";
import { requireDiaryMember } from "@/lib/dal";
import { parseDiaryFilters } from "@/modules/memories/filters";
import { listMemories, listUpcomingPlans } from "@/modules/memories/queries";
import type { MemoryRecord } from "@/modules/memories/types";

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

export default async function OurStoryPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { user, diary } = await requireDiaryMember();
  const filters = parseDiaryFilters(await searchParams, diary.timezone);
  const storyFilters = {
    ...filters,
    status: filters.status === "ALL" ? "COMPLETED" : filters.status,
  };
  const memories = await listMemories(storyFilters);
  const upcoming = filters.status === "ALL" ? await listUpcomingPlans() : [];
  const featured = memories[0];
  const groups = groupByMonth(memories);

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-10">
      <header>
        <p className="font-hand text-2xl text-muted-rose">welcome back</p>
        <h1 className="mt-2 font-serif text-4xl sm:text-5xl">{diary.name}</h1>
        <p className="mt-4 max-w-xl text-base leading-7 text-soft-grey">
          Hello, {user.displayName}. This is your shared diary. When a day is
          worth keeping, it appears here in order.
        </p>
        <Link
          href="/photographs"
          className="mt-4 inline-flex text-sm text-deep-wine md:hidden"
        >
          Open albums
        </Link>
      </header>

      <DiaryFiltersForm action="/" filters={filters} showOrder />

      {featured ? (
        <section className="border border-fine-border bg-warm-sand/30 p-6">
          <p className="font-hand text-xl text-muted-rose">
            {filters.order === "oldest" ? "the beginning" : "the latest page"}
          </p>
          <h2 className="mt-2 font-serif text-4xl">
            <Link href={`/memories/${featured.id}`}>{featured.title}</Link>
          </h2>
        </section>
      ) : (
        <EmptyState
          title="No memories here yet"
          body="The first page is still blank. Add a memory when you are ready to keep a day, a place, or a small detail you do not want to forget."
        />
      )}

      {groups.map((group) => (
        <section key={group.label}>
          <h2 className="font-serif text-3xl">{group.label}</h2>
          <div className="mt-2">
            {group.memories.map((memory) => (
              <MemoryCard key={memory.id} memory={memory} />
            ))}
          </div>
        </section>
      ))}

      {upcoming.length > 0 ? (
        <section>
          <h2 className="font-serif text-3xl">Coming up</h2>
          <ul className="mt-4 flex flex-col gap-3">
            {upcoming.slice(0, 3).map((plan) => (
              <li key={plan.id}>
                <Link href={`/memories/${plan.id}`} className="hover:text-deep-wine">
                  {plan.eventDate} · {plan.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
