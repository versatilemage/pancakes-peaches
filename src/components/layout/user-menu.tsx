"use client";

import { useState } from "react";
import { CompanionAvatar } from "@/components/brand/companion-avatar";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import {
  getCompanionLabel,
  type CompanionId,
} from "@/lib/companion-labels";
import { logOut } from "@/modules/auth/actions";

type UserMenuProps = {
  displayName: string;
  companion?: CompanionId | null;
};

export function UserMenu({ displayName, companion }: UserMenuProps) {
  const [open, setOpen] = useState(false);
  const companionLabel = getCompanionLabel(companion);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 rounded-sm border border-fine-border bg-paper px-2 py-1.5 text-sm"
        aria-haspopup="dialog"
      >
        <CompanionAvatar displayName={displayName} companion={companion} />
        <span className="hidden sm:inline">{displayName}</span>
      </button>
      <Dialog open={open} title="Your account" onClose={() => setOpen(false)}>
        <div className="flex items-center gap-3">
          <CompanionAvatar
            displayName={displayName}
            companion={companion}
            size="md"
          />
          <div>
            <p>Signed in as {displayName}.</p>
            {companionLabel ? (
              <p className="mt-1 text-ink">{companionLabel}</p>
            ) : null}
          </div>
        </div>
        <form action={logOut} className="mt-6">
          <Button type="submit" variant="secondary">
            Log out
          </Button>
        </form>
      </Dialog>
    </>
  );
}
