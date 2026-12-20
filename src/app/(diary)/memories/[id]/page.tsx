import Link from "next/link";
import { notFound } from "next/navigation";
import { AlbumLink } from "@/components/memories/album-link";
import { ContributorLine } from "@/components/memories/contributor-line";
import { DeleteMemoryButton } from "@/components/memories/delete-memory-button";
import { formatLongDate, parseDateInput } from "@/lib/dates";
import { requireDiaryMember } from "@/lib/dal";
import { getMemory } from "@/modules/memories/queries";

export default async function MemoryDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  await requireDiaryMember();
  const { id } = await params;
  const { saved } = await searchParams;
  const memory = await getMemory(id);

  if (!memory) {
    notFound();
  }

  const date = parseDateInput(memory.eventDate);

  return (
    <article className="mx-auto flex max-w-3xl flex-col gap-8">
      {saved ? (
        <p className="border border-fine-border bg-warm-sand/40 px-4 py-3 text-sm">
          This page is saved in the diary.
        </p>
      ) : null}
      <header>
        <p className="text-sm text-soft-grey">
          {date ? formatLongDate(date) : memory.eventDate}
          {memory.startTime ? ` · ${memory.startTime}` : ""}
          {memory.status === "PLANNED" ? " · Planned" : " · Completed"}
        </p>
        <h1 className="mt-3 font-serif text-5xl">{memory.title}</h1>
      </header>

      {memory.description ? (
        <section>
          <h2 className="font-serif text-3xl">The story of this day</h2>
          <p className="mt-4 whitespace-pre-wrap text-base leading-8">
            {memory.description}
          </p>
        </section>
      ) : null}

      <section>
        <h2 className="font-serif text-3xl">Places</h2>
        {memory.locations.length === 0 ? (
          <p className="mt-3 text-soft-grey">No places were added to this day.</p>
        ) : (
          <ol className="mt-4 flex flex-col gap-4">
            {memory.locations.map((location) => (
              <li key={location.id} className="border-b border-fine-border pb-4">
                <p className="font-medium">
                  {location.visitOrder}. {location.placeName}
                </p>
                {location.formattedAddress ? (
                  <p className="mt-1 text-sm text-soft-grey">
                    {location.formattedAddress}
                  </p>
                ) : null}
                {location.arrivalTime ? (
                  <p className="mt-1 text-sm text-soft-grey">
                    Arrived around {location.arrivalTime}
                  </p>
                ) : null}
                {location.note ? <p className="mt-2 leading-7">{location.note}</p> : null}
              </li>
            ))}
          </ol>
        )}
      </section>

      {memory.notes.length > 0 ? (
        <section>
          <h2 className="font-serif text-3xl">Notes</h2>
          {memory.notes.map((note) => (
            <p key={note.id} className="mt-3 whitespace-pre-wrap leading-7">
              {note.content}
            </p>
          ))}
        </section>
      ) : null}

      {memory.tags.length > 0 ? (
        <p className="text-sm text-soft-grey">{memory.tags.join(" · ")}</p>
      ) : null}

      <section className="flex flex-col gap-3">
        <ContributorLine label="Written by" person={memory.createdBy} />
        <ContributorLine label="Last edited by" person={memory.updatedBy} />
      </section>

      <section className="border border-fine-border bg-warm-sand/30 p-5">
        <h2 className="font-serif text-3xl">Photographs</h2>
        {memory.googlePhotosAlbumUrl ? (
          <>
            <p className="mt-3 max-w-xl text-sm leading-6 text-soft-grey">
              The photographs for this day live in Google Photos. Opening the
              album leaves this diary and uses Google Photos sharing.
            </p>
            <div className="mt-4">
              <AlbumLink href={memory.googlePhotosAlbumUrl} />
            </div>
          </>
        ) : (
          <p className="mt-3 text-sm leading-6 text-soft-grey">
            No Google Photos album is linked yet. You can add one when you edit
            this memory.
          </p>
        )}
      </section>

      <div className="flex flex-wrap gap-3">
        <Link
          href={`/memories/${memory.id}/edit`}
          className="inline-flex min-h-11 items-center rounded-sm bg-deep-wine px-4 text-sm text-paper"
        >
          Edit
        </Link>
        <DeleteMemoryButton memoryId={memory.id} />
      </div>
    </article>
  );
}
