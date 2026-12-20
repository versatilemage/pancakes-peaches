import { StickyNotesBoard } from "@/components/notes/sticky-notes-board";
import { requireDiaryMember } from "@/lib/dal";
import { listStickyNotes } from "@/modules/notes/queries";

export default async function LittleThingsPage() {
  await requireDiaryMember();
  const notes = await listStickyNotes();

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <header>
        <p className="font-hand text-2xl text-muted-rose">kept nearby</p>
        <h1 className="mt-1 font-serif text-4xl">Little Things</h1>
        <p className="mt-3 max-w-xl text-base leading-7 text-soft-grey">
          Sticky notes for the small things that are not tied to a single day.
        </p>
      </header>
      <StickyNotesBoard notes={notes} />
    </div>
  );
}
