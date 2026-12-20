type AlbumLinkProps = {
  href: string;
  className?: string;
};

export function AlbumLink({ href, className = "" }: AlbumLinkProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex min-h-11 items-center rounded-sm border border-fine-border bg-warm-sand px-4 text-sm text-ink ${className}`}
    >
      Open album in Google Photos
    </a>
  );
}
