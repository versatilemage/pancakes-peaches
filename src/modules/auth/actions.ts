"use server";

import { signIn, signOut } from "@/auth";

export async function continueWithGoogle() {
  await signIn("google", { redirectTo: "/" });
}

export async function logOut() {
  await signOut({ redirectTo: "/sign-in" });
}
