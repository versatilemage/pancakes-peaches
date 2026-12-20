import type { ReactNode } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { requireDiaryMember } from "@/lib/dal";

export async function AuthenticatedShell({
  children,
}: {
  children: ReactNode;
}) {
  const { user } = await requireDiaryMember();

  return (
    <AppShell displayName={user.displayName} companion={user.companion}>
      {children}
    </AppShell>
  );
}
