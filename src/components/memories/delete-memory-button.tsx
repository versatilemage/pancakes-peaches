"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { deleteMemory } from "@/modules/memories/actions";

export function DeleteMemoryButton({ memoryId }: { memoryId: string }) {
  const [open, setOpen] = useState(false);
  const deleteAction = deleteMemory.bind(null, memoryId);

  return (
    <>
      <Button type="button" variant="secondary" onClick={() => setOpen(true)}>
        Remove this memory
      </Button>
      <Dialog
        open={open}
        title="Remove this memory?"
        onClose={() => setOpen(false)}
      >
        <p>
          This removes the diary entry and its album link. It does not delete
          the Google Photos album or any photographs.
        </p>
        <form action={deleteAction} className="mt-6 flex gap-3">
          <Button type="submit">Remove this memory</Button>
          <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
            Keep it
          </Button>
        </form>
      </Dialog>
    </>
  );
}
