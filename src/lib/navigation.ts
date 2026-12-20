export const navItems = [
  { href: "/", label: "Our Story", shortLabel: "Story", icon: "story" },
  { href: "/map", label: "Our Map", shortLabel: "Map", icon: "map" },
  { href: "/photographs", label: "Photographs", shortLabel: "Albums", icon: "albums" },
  { href: "/plans", label: "Our Plans", shortLabel: "Plans", icon: "plans" },
  { href: "/little-things", label: "Little Things", shortLabel: "Notes", icon: "notes" },
] as const;

export const mobileNavItems = [
  { href: "/", label: "Story", icon: "story" },
  { href: "/map", label: "Map", icon: "map" },
  { href: "/little-things", label: "Notes", icon: "notes" },
  { href: "/plans", label: "Plans", icon: "plans" },
] as const;
