"use client";
import { Card, Badge, PageHeader } from "../../../components/ui";
import { useStore } from "../../../lib/store";
import { strandName } from "../../../lib/content";

export default function Materials() {
  const { state } = useStore();
  return (
    <>
      <PageHeader title="Learning materials" sub="Teaching notes, materials lists and assessment overview for each published lesson." />
      <div className="space-y-4">
        {state.lessons.filter((l) => l.status === "PUBLISHED").map((l) => (
          <Card key={l.id}>
            <div className="flex flex-wrap items-center gap-2"><h2 className="font-bold">{l.title}</h2><Badge tone="info">{strandName(l.strand)}</Badge><Badge>Grade {l.grade}</Badge><Badge>{l.minutes} min</Badge></div>
            <p className="mt-2 text-sm text-muted">{l.summary}</p>
            <div className="mt-3 grid gap-4 text-sm md:grid-cols-3">
              <div><p className="font-semibold">Teaching notes</p><p className="mt-1 leading-6 text-muted">{l.teacherNotes}</p></div>
              <div><p className="font-semibold">Materials</p><ul className="mt-1 list-disc pl-5 leading-6 text-muted">{l.materials.map((m) => <li key={m}>{m}</li>)}</ul></div>
              <div><p className="font-semibold">Assessment</p><p className="mt-1 leading-6 text-muted">{l.questions.filter((q) => q.kind === "MCQ").length} multiple-choice, {l.questions.filter((q) => q.kind !== "MCQ").length} written/scenario. Practical: {l.practical.title}.</p></div>
            </div>
          </Card>
        ))}
      </div>
    </>
  );
}
