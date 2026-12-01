"use client";
import { useParams } from "next/navigation";
import { EmptyState, Button, PageHeader } from "../../../../components/ui";
import { AssessmentRunner } from "../../../../components/AssessmentRunner";
import { useStore } from "../../../../lib/store";
import { submitAssessment } from "../../../../lib/engine";
import { STRANDS, strandName } from "../../../../lib/content";
import { summativeQuestions } from "../../../../lib/scoring";
import type { Strand } from "../../../../lib/types";

export default function Summative() {
  const { strand } = useParams<{ strand: string }>();
  const { state, user, act } = useStore();
  if (!user) return null;
  const s = STRANDS.find((x) => x.id === strand)?.id as Strand | undefined;
  if (!s) return <EmptyState title="Focus area not found" action={<Button href="/student/progress">Back to progress</Button>} />;
  const questions = summativeQuestions(state.lessons, s);
  return (
    <>
      <PageHeader title={`End-of-area test: ${strandName(s)}`} sub="Summative assessment · multiple-choice questions from every lesson in this focus area." />
      <AssessmentRunner
        title="test" questions={questions} backHref="/student/progress" backLabel="Back to progress"
        onSubmit={(answers) => act((st) => { const r = submitAssessment(st, { userId: user.id, kind: "SUMMATIVE", strand: s, answers, at: new Date().toISOString() }); return { state: r.state, result: { attempt: r.attempt, newBadges: r.newBadges } }; })}
      />
    </>
  );
}
