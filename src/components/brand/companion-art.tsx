type CompanionArtProps = {
  companion: "PANCAKE" | "PEACH";
  className?: string;
  title?: string;
};

export function CompanionArt({
  companion,
  className = "",
  title,
}: CompanionArtProps) {
  if (companion === "PANCAKE") {
    return <PancakeArt className={className} title={title} />;
  }

  return <PeachArt className={className} title={title} />;
}

function PancakeArt({
  className,
  title,
}: {
  className?: string;
  title?: string;
}) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      role={title ? "img" : "presentation"}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      {title ? <title>{title}</title> : null}
      <ellipse cx="32" cy="46" rx="20" ry="7" fill="#E6D8C8" />
      <ellipse cx="32" cy="40" rx="20" ry="8" fill="#E8C98A" />
      <ellipse cx="32" cy="33" rx="20" ry="8.5" fill="#F0D7A2" />
      <ellipse cx="32" cy="26" rx="19" ry="9" fill="#F6E3B8" />
      <ellipse cx="32" cy="24.5" rx="12" ry="4.2" fill="#F3C56B" opacity="0.85" />
      <circle cx="26.5" cy="25" r="1.15" fill="#34302D" />
      <circle cx="37.5" cy="25" r="1.15" fill="#34302D" />
      <path
        d="M28.5 29.2c1.4 1.3 5.6 1.3 7 0"
        fill="none"
        stroke="#813F4B"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
    </svg>
  );
}

function PeachArt({
  className,
  title,
}: {
  className?: string;
  title?: string;
}) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      role={title ? "img" : "presentation"}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      {title ? <title>{title}</title> : null}
      <path
        d="M33 14c6-7 14-6 16-2-6 1-10 4-12 8"
        fill="#9B9B80"
      />
      <path
        d="M32 18c11 0 18 8 18 18 0 12-8 20-18 20S14 48 14 36c0-10 7-18 18-18Z"
        fill="#E2A08A"
      />
      <path
        d="M32 20c-1 10-1 22 0 34"
        fill="none"
        stroke="#C98472"
        strokeWidth="1.2"
      />
      <circle cx="26.5" cy="34" r="1.15" fill="#34302D" />
      <circle cx="37.5" cy="34" r="1.15" fill="#34302D" />
      <path
        d="M28.5 38.4c1.4 1.3 5.6 1.3 7 0"
        fill="none"
        stroke="#813F4B"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function PairedCompanions({ className = "" }: { className?: string }) {
  return (
    <div
      className={`flex items-end gap-1 ${className}`}
      aria-hidden="true"
    >
      <CompanionArt companion="PANCAKE" className="h-14 w-14" />
      <CompanionArt companion="PEACH" className="h-14 w-14" />
    </div>
  );
}
