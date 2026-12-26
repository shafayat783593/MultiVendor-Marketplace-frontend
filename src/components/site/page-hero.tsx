export function PageHero({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="relative overflow-hidden rounded-3xl bg-primary px-6 py-10 text-primary-foreground sm:px-10 sm:py-14">
      <div
        aria-hidden
        className="absolute -top-24 -right-16 size-72 rounded-full bg-highlight/30 blur-3xl"
      />
      <p className="text-xs font-semibold uppercase tracking-[0.2em] opacity-75">{eyebrow}</p>
      <h1 className="mt-2 max-w-2xl text-3xl font-bold tracking-tight sm:text-5xl">{title}</h1>
      {children && <div className="mt-4 max-w-xl text-sm opacity-90 sm:text-base">{children}</div>}
    </section>
  );
}
