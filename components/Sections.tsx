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
export function Section({ children, tint, className = "", seamless = false }: { children: React.ReactNode; tint?: boolean; className?: string; seamless?: boolean }) {
  const inner = <div className={`mx-auto max-w-6xl px-4 py-12 sm:py-16 ${className}`}>{children}</div>;
  const tintClass = seamless ? "bg-surface/55" : "border-y border-border/70 bg-surface/55";
  return tint ? <section className={tintClass}>{inner}</section> : <section>{inner}</section>;
}

type SectionTone = "base" | "tint";
type SectionTransitionStyle = "rolling" | "terraces" | "contours";
const sectionToneColor = (tone: SectionTone) => tone === "tint"
  ? "color-mix(in srgb, var(--surface) 55%, var(--background))"
  : "var(--background)";
const sectionTransitionPaths: Record<SectionTransitionStyle, { accent: string; fill: string; contours: string[] }> = {
  rolling: {
    accent: "M0 34 C170 8 320 15 490 39 S800 75 970 45 S1270 13 1440 38 L1440 100 H0Z",
    fill: "M0 54 C170 28 320 35 490 59 S800 95 970 65 S1270 33 1440 58 L1440 100 H0Z",
    contours: [
      "M0 38 C170 12 320 19 490 43 S800 79 970 49 S1270 17 1440 42",
      "M0 45 C170 19 320 26 490 50 S800 86 970 56 S1270 24 1440 49",
    ],
  },
  terraces: {
    accent: "M0 30 C100 30 130 22 240 22 H405 C510 22 520 39 625 39 H800 C910 39 925 20 1040 20 H1215 C1320 20 1340 36 1440 36 L1440 100 H0Z",
    fill: "M0 50 C100 50 130 42 240 42 H405 C510 42 520 59 625 59 H800 C910 59 925 40 1040 40 H1215 C1320 40 1340 56 1440 56 L1440 100 H0Z",
    contours: [
      "M0 34 C100 34 130 26 240 26 H405 C510 26 520 43 625 43 H800 C910 43 925 24 1040 24 H1215 C1320 24 1340 40 1440 40",
      "M0 42 C100 42 130 34 240 34 H405 C510 34 520 51 625 51 H800 C910 51 925 32 1040 32 H1215 C1320 32 1340 48 1440 48",
    ],
  },
  contours: {
    accent: "M0 38 C190 14 360 20 520 42 S850 72 1010 45 S1280 16 1440 40 L1440 100 H0Z",
    fill: "M0 58 C190 34 360 40 520 62 S850 92 1010 65 S1280 36 1440 60 L1440 100 H0Z",
    contours: [
      "M0 31 C190 7 360 13 520 35 S850 65 1010 38 S1280 9 1440 33",
      "M0 38 C190 14 360 20 520 42 S850 72 1010 45 S1280 16 1440 40",
      "M0 45 C190 21 360 27 520 49 S850 79 1010 52 S1280 23 1440 47",
    ],
  },
};

export function SectionTransition({ from, to, style = "rolling" }: { from: SectionTone; to: SectionTone; style?: SectionTransitionStyle }) {
  const shape = sectionTransitionPaths[style];
  return (
    <div aria-hidden="true" className="pointer-events-none relative z-20 -mb-10 h-10 overflow-hidden sm:-mb-14 sm:h-14" style={{ backgroundColor: sectionToneColor(from) }}>
      <svg className="block h-full w-full" viewBox="0 0 1440 100" preserveAspectRatio="none">
        <path d={shape.accent} fill="var(--leaf)" opacity="0.18" />
        <path d={shape.fill} fill={sectionToneColor(to)} />
        {shape.contours.map((path, index) => (
          <path key={index} d={path} fill="none" stroke="var(--primary)" strokeOpacity="0.18" strokeWidth="1.5" />
        ))}
      </svg>
    </div>
  );
}

export function HeroFieldTransition() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-12 sm:h-16">
      <svg className="block h-full w-full" viewBox="0 0 1440 100" preserveAspectRatio="none">
        <path d="M0 36 C150 36 205 49 350 49 C520 49 570 30 730 30 C900 30 980 51 1110 51 C1260 51 1330 35 1440 35 L1440 100 H0Z" fill="var(--leaf)" opacity="0.18" />
        <path d="M0 58 C150 58 205 71 350 71 C520 71 570 52 730 52 C900 52 980 73 1110 73 C1260 73 1330 57 1440 57 L1440 100 H0Z" fill="var(--background)" />
        <path d="M0 36 C150 36 205 49 350 49 C520 49 570 30 730 30 C900 30 980 51 1110 51 C1260 51 1330 35 1440 35" fill="none" stroke="var(--leaf)" strokeOpacity="0.35" strokeWidth="1.5" />
      </svg>
    </div>
  );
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
