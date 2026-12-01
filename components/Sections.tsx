import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function Eyebrow({ children }: { children: React.ReactNode }) {
  return <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-primary">{children}</p>;
}
export function SectionTitle({ eyebrow, title, body }: { eyebrow?: string; title: string; body?: string }) {
  return (
    <div className="max-w-2xl">
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</h2>
      {body && <p className="mt-3 leading-7 text-muted">{body}</p>}
    </div>
  );
}
export function Section({ children, tint, className = "" }: { children: React.ReactNode; tint?: boolean; className?: string }) {
  const inner = <div className={`mx-auto max-w-6xl px-4 py-12 sm:py-16 ${className}`}>{children}</div>;
  return tint ? <section className="border-y border-border/70 bg-surface/55">{inner}</section> : <section>{inner}</section>;
}
export function PageHero({ eyebrow, title, body }: { eyebrow: string; title: string; body: string }) {
  return (
    <div className="border-b border-border/70 bg-gradient-to-b from-leaf/10 to-transparent">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h1 className="max-w-3xl text-balance text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h1>
        <p className="mt-4 max-w-2xl text-lg leading-8 text-muted">{body}</p>
      </div>
    </div>
  );
}
export function LinkPill({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="group inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-2.5 text-sm font-bold transition hover:border-primary hover:text-primary">
      {children} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
    </Link>
  );
}
