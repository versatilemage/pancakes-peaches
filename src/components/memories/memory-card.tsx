import Link from "next/link";
import { excerpt, formatShortDate, parseDateInput } from "@/lib/dates";
import type { MemoryRecord } from "@/modules/memories/types";

type MemoryCardProps = {
  memory: MemoryRecord;
};

export function MemoryCard({ memory }: MemoryCardProps) {
  const date = parseDateInput(memory.eventDate);
  const places = memory.locations.map((location) => location.placeName).join(" · ");
  const story = excerpt(memory.description);

  return (
    <article className="border-b border-fine-border py-6">
      <p className="text-sm text-soft-grey">
        {date ? formatShortDate(date) : memory.eventDate}
        {memory.status === "PLANNED" ? " · Planned" : ""}
        {memory.googlePhotosAlbumUrl ? " · Album linked" : ""}
      </p>
      <h3 className="mt-2 font-serif text-3xl">
        <Link href={`/memories/${memory.id}`} className="hover:text-deep-wine">
          {memory.title}
        </Link>
      </h3>
      {places ? <p className="mt-2 text-sm text-soft-grey">{places}</p> : null}
      {story ? <p className="mt-3 max-w-2xl leading-7">{story}</p> : null}
    </article>
  );
}
