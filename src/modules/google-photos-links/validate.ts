const GOOGLE_PHOTOS_HOSTS = new Set([
  "photos.google.com",
  "photos.app.goo.gl",
  "goo.gl",
]);

export function parseGooglePhotosAlbumUrl(value: string | null | undefined) {
  const trimmed = value?.trim() ?? "";

  if (!trimmed) {
    return { ok: true as const, url: null };
  }

  let parsed: URL;

  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      ok: false as const,
      error: "Enter a full Google Photos album link, starting with https://.",
    };
  }

  if (parsed.protocol !== "https:") {
    return {
      ok: false as const,
      error: "The album link must use https.",
    };
  }

  const host = parsed.hostname.toLowerCase();
  const isGooglePhotosHost =
    GOOGLE_PHOTOS_HOSTS.has(host) || host.endsWith(".google.com");

  if (!isGooglePhotosHost) {
    return {
      ok: false as const,
      error: "Use a Google Photos album link.",
    };
  }

  if (host === "goo.gl" && !parsed.pathname.startsWith("/photos")) {
    return {
      ok: false as const,
      error: "Use a Google Photos album link.",
    };
  }

  return { ok: true as const, url: parsed.toString() };
}
