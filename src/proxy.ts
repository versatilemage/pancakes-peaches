import { NextResponse } from "next/server";
import { auth } from "@/auth";

const publicPaths = ["/sign-in", "/unauthorized"];

export const proxy = auth((request) => {
  const { pathname } = request.nextUrl;
  const isPublic = publicPaths.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );
  const isAuthApi = pathname.startsWith("/api/auth");
  const isSignedIn = Boolean(request.auth?.user);

  if (!isSignedIn && !isPublic && !isAuthApi) {
    const signInUrl = new URL("/sign-in", request.nextUrl.origin);
    signInUrl.searchParams.set("from", pathname);
    return NextResponse.redirect(signInUrl);
  }

  if (isSignedIn && pathname === "/sign-in") {
    return NextResponse.redirect(new URL("/", request.nextUrl.origin));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
