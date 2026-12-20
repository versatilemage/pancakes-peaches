import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-dvh items-center justify-center px-6">
      <main className="max-w-lg">
        <h1 className="font-serif text-4xl">This page is not in the diary</h1>
        <p className="mt-4 text-base leading-7 text-soft-grey">
          The page you asked for does not exist.
        </p>
        <Link
          href="/"
          className="mt-8 inline-flex min-h-11 items-center rounded-sm bg-deep-wine px-4 text-sm text-paper"
        >
          Return to Our Story
        </Link>
      </main>
    </div>
  );
}
