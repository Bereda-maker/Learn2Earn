import type { ReactNode } from "react";

export function DashboardHero({
  eyebrow,
  title,
  description,
  meta,
  action,
}: {
  eyebrow: string;
  title: string;
  description: string;
  meta?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <section className="relative isolate mb-5 overflow-hidden rounded-[1.75rem] bg-primary px-5 py-5 text-bg shadow-card sm:px-7 sm:py-6">
      <div className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full border-[24px] border-accent/10" aria-hidden />
      <div className="pointer-events-none absolute -bottom-24 right-24 h-40 w-40 rounded-full border border-bg/10" aria-hidden />
      <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-[.2em] text-accent">{eyebrow}</p>
          <h1 className="mt-1 text-balance font-editorial text-2xl font-semibold leading-tight tracking-tight sm:text-3xl">{title}</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-bg/80">{description}</p>
          {meta && <div className="mt-4 flex flex-wrap gap-2">{meta}</div>}
        </div>
        {action && <div className="shrink-0 self-start sm:self-center">{action}</div>}
      </div>
    </section>
  );
}
