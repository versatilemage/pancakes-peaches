"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NavIcon } from "@/components/layout/nav-icons";
import { mobileNavItems, navItems } from "@/lib/navigation";

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

export function SidebarNav() {
  const pathname = usePathname();

  return (
    <nav className="mt-10 flex flex-col gap-1" aria-label="Diary">
      {navItems.map((item) => {
        const active = isActive(pathname, item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            className={`rounded-sm px-3 py-2 text-sm ${
              active
                ? "bg-warm-sand text-ink"
                : "text-soft-grey hover:bg-warm-sand/60 hover:text-ink"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-30 border-t border-fine-border bg-paper/95 pb-[env(safe-area-inset-bottom)] md:hidden"
      aria-label="Diary"
    >
      <ul className="grid grid-cols-5 items-end px-2 pt-1">
        {mobileNavItems.slice(0, 2).map((item) => (
          <MobileNavLink key={item.href} item={item} pathname={pathname} />
        ))}
        <li className="flex justify-center">
          <Link
            href="/memories/new"
            className="-mt-5 flex h-14 w-14 items-center justify-center rounded-full bg-deep-wine text-paper shadow-[0_8px_20px_rgba(129,63,75,0.28)]"
            aria-label="Add a memory"
          >
            <NavIcon name="add" className="h-6 w-6" />
          </Link>
        </li>
        {mobileNavItems.slice(2).map((item) => (
          <MobileNavLink key={item.href} item={item} pathname={pathname} />
        ))}
      </ul>
    </nav>
  );
}

function MobileNavLink({
  item,
  pathname,
}: {
  item: (typeof mobileNavItems)[number];
  pathname: string;
}) {
  const active = isActive(pathname, item.href);

  return (
    <li>
      <Link
        href={item.href}
        className={`flex min-h-14 flex-col items-center justify-center gap-1 text-[11px] ${
          active ? "text-deep-wine" : "text-soft-grey"
        }`}
      >
        <NavIcon name={item.icon} />
        <span>{item.label}</span>
      </Link>
    </li>
  );
}
