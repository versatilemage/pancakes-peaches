type EmptyStateProps = {
  title: string;
  body: string;
};

export function EmptyState({ title, body }: EmptyStateProps) {
  return (
    <section className="border border-fine-border bg-warm-sand/40 px-6 py-12 sm:px-10">
      <p className="font-hand text-xl text-muted-rose">still unwritten</p>
      <h2 className="mt-3 font-serif text-3xl text-ink sm:text-4xl">{title}</h2>
      <p className="mt-4 max-w-xl text-base leading-7 text-soft-grey">{body}</p>
    </section>
  );
}
