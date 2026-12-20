import { Suspense, type ReactNode } from "react";
import { AuthenticatedShell } from "@/components/layout/authenticated-shell";

export default function DiaryLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center bg-paper text-soft-grey">
          Opening the diary…
        </div>
      }
    >
      <AuthenticatedShell>{children}</AuthenticatedShell>
    </Suspense>
  );
}
