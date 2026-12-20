"use client";

import { Button } from "@/components/ui/button";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-dvh items-center justify-center px-6">
      <main className="max-w-lg">
        <h1 className="font-serif text-4xl">Something went wrong</h1>
        <p className="mt-4 text-base leading-7 text-soft-grey">
          The diary could not be opened just now. You can try again.
        </p>
        <Button className="mt-8" onClick={reset}>
          Try again
        </Button>
      </main>
    </div>
  );
}
