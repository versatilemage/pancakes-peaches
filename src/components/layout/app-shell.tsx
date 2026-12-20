"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Wordmark } from "@/components/brand/wordmark";
import { BottomNav, SidebarNav } from "@/components/layout/nav-links";
import { UserMenu } from "@/components/layout/user-menu";
import type { CompanionId } from "@/lib/companion-labels";

type AppShellProps = {
  children: ReactNode;
  displayName: string;
  companion?: CompanionId | null;
};

export function AppShell({ children, displayName, companion }: AppShellProps) {
  const pathname = usePathname();
  const immersiveMap = pathname === "/map";

  return (
    <div className="min-h-dvh bg-paper text-ink">
      <aside className="fixed inset-y-0 left-0 hidden w-60 border-r border-fine-border bg-paper px-5 py-8 md:flex md:flex-col">
        <Wordmark compact />
        <SidebarNav />
        <Link
          href="/memories/new"
          className="mt-auto inline-flex min-h-11 items-center justify-center rounded-sm bg-deep-wine px-4 text-sm text-paper"
        >
          Add a memory
        </Link>
      </aside>

      <div className="md:pl-60">
        <header
          className={`flex items-center justify-between border-b border-fine-border px-4 py-3 sm:px-8 ${
            immersiveMap ? "hidden md:flex" : ""
          }`}
        >
          <div className="md:hidden">
            <Wordmark compact />
          </div>
          <p className="hidden text-sm text-soft-grey md:block">
            A private diary for the two of you
          </p>
          <div className="ml-auto flex items-center gap-3">
            <UserMenu displayName={displayName} companion={companion} />
          </div>
        </header>
        <main
          className={
            immersiveMap
              ? "p-0 pb-[calc(4.5rem+env(safe-area-inset-bottom))] md:px-8 md:py-8 md:pb-12"
              : "px-4 py-6 pb-[calc(6.5rem+env(safe-area-inset-bottom))] sm:px-8 md:pb-12"
          }
        >
          {children}
        </main>
      </div>

      <BottomNav />
    </div>
  );
}
