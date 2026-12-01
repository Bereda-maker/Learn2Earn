"use client";
import Link from "next/link";
import { useState } from "react";
import { Lock, Clock } from "lucide-react";
import { Badge, Card, EmptyState, LevelBadge, PageHeader, cx } from "../../../components/ui";
import { STRAND_ICONS } from "../../../components/icons";
import { STRANDS, strandName } from "../../../lib/content";
import { useStore } from "../../../lib/store";
import { bestAttemptsByLesson, effectiveLevel } from "../../../lib/derive";
import type { Strand } from "../../../lib/types";

export default function Lessons() {
  const { state, user } = useStore();
  const [strand, setStrand] = useState<Strand | "ALL">("ALL");
  const [grade, setGrade] = useState<number | "ALL">("ALL");
  if (!user) return null;
  const best = bestAttemptsByLesson(state.attempts, user.id);
  const list = state.lessons.filter((l) => l.status === "PUBLISHED" && (strand === "ALL" || l.strand === strand) && (grade === "ALL" || l.grade === grade));
  const chip = (active: boolean) => cx("min-h-10 rounded-full border px-4 py-2 text-sm font-semibold transition", active ? "border-primary bg-primary text-bg" : "border-border bg-surface text-muted hover:border-primary");
  return (
    <>
      <PageHeader title="Lessons" sub="Short practical lessons with demonstrations, then an assessment to show what you understand." />
      <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Filter by focus area">
        <button className={chip(strand === "ALL")} onClick={() => setStrand("ALL")}>All areas</button>
        {STRANDS.map((s) => <button key={s.id} className={chip(strand === s.id)} onClick={() => setStrand(s.id)}>{s.name}</button>)}
      </div>
      <div className="mb-5 flex flex-wrap gap-2" role="group" aria-label="Filter by grade">
        {(["ALL", 7, 8, 9] as const).map((g) => <button key={g} className={chip(grade === g)} onClick={() => setGrade(g)}>{g === "ALL" ? "All grades" : `Grade ${g}`}</button>)}
      </div>
      {list.length === 0 ? <EmptyState title="No lessons match" body="Try a different filter." /> : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((l) => {
            const Icon = STRAND_ICONS[l.strand]; const b = best.get(l.id); const locked = user.plan === "FREE" && !l.free;
            return (
              <Link key={l.id} href={`/student/lessons/${l.id}`} className="group block">
                <Card className="h-full transition group-hover:-translate-y-0.5 group-hover:border-primary group-hover:shadow-md">
                  <div className="flex items-start justify-between gap-2"><span className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary"><Icon size={19} aria-hidden /></span>{locked ? <Badge tone="warning"><Lock size={11} className="mr-1 inline" aria-hidden />Student plan</Badge> : <LevelBadge level={b ? effectiveLevel(b) : null} />}</div>
                  <h2 className="mt-3 font-bold leading-snug">{l.title}</h2>
                  <p className="mt-1 line-clamp-3 text-sm leading-6 text-muted">{l.summary}</p>
                  <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted"><span>{strandName(l.strand)}</span><span>Grade {l.grade}</span><span className="inline-flex items-center gap-1"><Clock size={12} aria-hidden />{l.minutes} min</span></p>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </>
  );
}
