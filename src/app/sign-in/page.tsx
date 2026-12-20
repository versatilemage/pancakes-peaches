import { PairedCompanions } from "@/components/brand/companion-art";
import { Button } from "@/components/ui/button";
import { isGoogleAuthConfigured } from "@/lib/allowlist";
import { continueWithGoogle } from "@/modules/auth/actions";

export default function SignInPage() {
  const googleReady = isGoogleAuthConfigured();

  return (
    <div className="flex min-h-dvh items-center justify-center px-6 py-16">
      <main className="w-full max-w-lg">
        <PairedCompanions />
        <p className="mt-8 font-hand text-2xl text-muted-rose">our story</p>
        <h1 className="mt-2 font-serif text-5xl tracking-tight sm:text-6xl">
          Pancakes & Peaches
        </h1>
        <p className="mt-5 max-w-md text-base leading-7 text-soft-grey">
          A little place for all the places we&apos;ve been, and all the moments
          we want to keep.
        </p>
        <form action={continueWithGoogle} className="mt-10">
          <Button type="submit" disabled={!googleReady} className="min-w-56">
            Continue with Google
          </Button>
        </form>
        {!googleReady ? (
          <p className="mt-4 max-w-md text-sm leading-6 text-soft-grey">
            Google sign-in is not configured yet. Add the OAuth client ID and
            secret on the server, then try again.
          </p>
        ) : null}
      </main>
    </div>
  );
}
