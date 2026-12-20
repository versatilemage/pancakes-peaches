import Link from "next/link";

type WordmarkProps = {
  href?: string;
  compact?: boolean;
};

export function Wordmark({ href = "/", compact = false }: WordmarkProps) {
  const content = (
    <span className="flex flex-col leading-none">
      <span
        className={`font-serif tracking-tight ${compact ? "text-xl sm:text-2xl" : "text-2xl"}`}
      >
        Pancakes & Peaches
      </span>
      <span className="mt-1 font-hand text-base text-muted-rose">
        our story
      </span>
    </span>
  );

  if (!href) {
    return content;
  }

  return (
    <Link href={href} className="inline-flex">
      {content}
    </Link>
  );
}
