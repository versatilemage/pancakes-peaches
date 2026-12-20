import Link from "next/link";

export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-dvh items-center justify-center px-6 py-16">
      <main className="w-full max-w-lg">
        <p className="font-hand text-2xl text-muted-rose">private</p>
        <h1 className="mt-2 font-serif text-4xl sm:text-5xl">
          This little space is private.
        </h1>
        <p className="mt-5 max-w-md text-base leading-7 text-soft-grey">
          This Google account hasn&apos;t been invited.
        </p>
        <Link
          href="/sign-in"
          className="mt-8 inline-flex min-h-11 items-center rounded-sm border border-fine-border bg-warm-sand px-4 text-sm"
        >
          Return to sign in
        </Link>
      </main>
    </div>
  );
}
