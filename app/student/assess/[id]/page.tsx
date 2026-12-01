"use client";
import { useParams } from "next/navigation";
import { EmptyState, Button, PageHeader } from "../../../../components/ui";
import { AssessmentRunner } from "../../../../components/AssessmentRunner";
import { useStore } from "../../../../lib/store";
import { submitAssessment } from "../../../../lib/engine";

export default function Assess() {
  const { id } = useParams<{ id: string }>();
  const { state, user, act } = useStore();
  const lesson = state.lessons.find((l) => l.id === id);
  if (!user) return null;
  if (!lesson || lesson.status !== "PUBLISHED") return <EmptyState title="Assessment not found" action={<Button href="/student/lessons">Back to lessons</Button>} />;
  if (user.plan === "FREE" && !lesson.free) return <EmptyState title="This lesson is on the Student plan" action={<Button href={`/student/lessons/${lesson.id}`}>Back to lesson</Button>} />;
  return (
    <>
      <PageHeader title={`Assessment: ${lesson.title}`} sub="Formative assessment · instant feedback · you can retake it." />
      <AssessmentRunner
        title="answers" questions={lesson.questions} backHref={`/student/lessons/${lesson.id}`} backLabel="Back to lesson"
        onSubmit={(answers) => act((s) => { const r = submitAssessment(s, { userId: user.id, kind: "FORMATIVE", lessonId: lesson.id, answers, at: new Date().toISOString() }); return { state: r.state, result: { attempt: r.attempt, newBadges: r.newBadges } }; })}
      />
    </>
  );
}
