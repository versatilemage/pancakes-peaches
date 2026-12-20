"use client";

import { useState } from "react";
import { CompanionAvatar } from "@/components/brand/companion-avatar";
import { Button } from "@/components/ui/button";
import {
  createStickyNote,
  deleteStickyNote,
  updateStickyNote,
} from "@/modules/notes/actions";
import { noteColors, type NoteColor, type StickyNote } from "@/modules/notes/types";

const colorClasses: Record<NoteColor, string> = {
  sand: "bg-[#f3e2b8]",
  rose: "bg-[#f0d4d1]",
  sage: "bg-[#dde0c8]",
  paper: "bg-[#fffaf3]",
};

function tiltFor(id: string) {
  const score = [...id].reduce((total, char) => total + char.charCodeAt(0), 0);
  return (score % 7) - 3;
}

export function StickyNotesBoard({ notes }: { notes: StickyNote[] }) {
  const [color, setColor] = useState<NoteColor>("sand");
  const [editingId, setEditingId] = useState<string | null>(null);

  return (
    <div className="flex flex-col gap-6">
      <form
        action={createStickyNote}
        className="rounded-2xl border border-fine-border bg-[#fffaf3] p-4 shadow-[0_10px_24px_rgba(52,48,45,0.06)]"
      >
        <label className="flex flex-col gap-2">
          <span className="font-hand text-2xl text-muted-rose">a little note</span>
          <textarea
            name="content"
            required
            maxLength={500}
            rows={3}
            placeholder="Write something worth keeping…"
            className="min-h-24 resize-none bg-transparent font-hand text-2xl leading-8 text-ink outline-none placeholder:text-soft-grey"
          />
        </label>
        <input type="hidden" name="color" value={color} />
        <div className="mt-3 flex items-center justify-between gap-3">
          <div className="flex gap-2">
            {noteColors.map((option) => (
              <button
                key={option}
                type="button"
                aria-label={`Use ${option} paper`}
                onClick={() => setColor(option)}
                className={`h-8 w-8 rounded-full border ${colorClasses[option]} ${
                  color === option ? "border-deep-wine" : "border-fine-border"
                }`}
              />
            ))}
          </div>
          <Button type="submit">Pin this note</Button>
        </div>
      </form>

      {notes.length === 0 ? (
        <p className="px-1 text-sm leading-6 text-soft-grey">
          The board is empty. Pin a thought, a promise, or a small thing you do
          not want to forget.
        </p>
      ) : (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {notes.map((note) => {
            const updateAction = updateStickyNote.bind(null, note.id);
            const deleteAction = deleteStickyNote.bind(null, note.id);
            const editing = editingId === note.id;

            return (
              <li
                key={note.id}
                className={`min-h-44 rounded-sm p-4 shadow-[2px_8px_18px_rgba(52,48,45,0.12)] ${colorClasses[note.color]}`}
                style={{ transform: `rotate(${tiltFor(note.id)}deg)` }}
              >
                {editing ? (
                  <form action={updateAction} className="flex h-full flex-col gap-3">
                    <textarea
                      name="content"
                      defaultValue={note.content}
                      required
                      maxLength={500}
                      rows={4}
                      className="min-h-24 resize-none bg-transparent font-hand text-2xl leading-8 outline-none"
                    />
                    <input type="hidden" name="color" value={note.color} />
                    <div className="mt-auto flex gap-2">
                      <Button type="submit">Save</Button>
                      <Button
                        type="button"
                        variant="ghost"
                        onClick={() => setEditingId(null)}
                      >
                        Cancel
                      </Button>
                    </div>
                  </form>
                ) : (
                  <div className="flex h-full flex-col">
                    <p className="whitespace-pre-wrap font-hand text-2xl leading-8">
                      {note.content}
                    </p>
                    <div className="mt-auto flex items-center justify-between gap-3 pt-4">
                      <div className="flex items-center gap-2 text-sm text-soft-grey">
                        <CompanionAvatar
                          displayName={note.author.displayName}
                          companion={note.author.companion}
                        />
                        <span>{note.author.displayName}</span>
                      </div>
                      <div className="flex gap-2 text-sm">
                        <button
                          type="button"
                          className="text-deep-wine"
                          onClick={() => setEditingId(note.id)}
                        >
                          Edit
                        </button>
                        <form action={deleteAction}>
                          <button type="submit" className="text-soft-grey">
                            Remove
                          </button>
                        </form>
                      </div>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
