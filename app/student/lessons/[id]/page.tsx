"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect } from "react";
import { ArrowLeft, Camera, ClipboardCheck, Lock, MonitorPlay, ShieldAlert, Wrench } from "lucide-react";
import { Badge, Button, Card, EmptyState, LevelBadge, PageHeader, useToast } from "../../../../components/ui";
import { useStore } from "../../../../lib/store";
import { logView } from "../../../../lib/engine";
import { bestAttemptsByLesson, effectiveLevel } from "../../../../lib/derive";
import { strandName } from "../../../../lib/content";

function Video({ url }: { url?: string }) {
  if (!url) return (
    <div className="grid aspect-video place-items-center rounded-2xl border border-dashed border-border bg-primary/5 p-6 text-center">
      <div><MonitorPlay className="mx-auto h-10 w-10 text-primary" aria-hidden /><p className="mt-2 font-semibold">Demonstration video coming soon</p><p className="mt-1 text-sm text-muted">Follow the illustrated steps below. Admins can attach a video to any lesson.</p></div>
    </div>
  );
  const embed = /youtube\.com\/embed\/|player\.vimeo\.com/.test(url);
  return embed
    ? <iframe src={url} title="Lesson demonstration" className="aspect-video w-full rounded-2xl border border-border" allow="fullscreen; picture-in-picture" loading="lazy" />
    : <video src={url} controls preload="metadata" className="aspect-video w-full rounded-2xl border border-border bg-black" />;
}

export default function LessonPage() {
  const { id } = useParams<{ id: string }>();
  const { state, user, update } = useStore();
  const toast = useToast();
  const lesson = state.lessons.find((l) => l.id === id);
  const uid_ = user?.id;
  const locked = !!user && !!lesson && user.plan === "FREE" && !lesson.free;

  useEffect(() => { if (uid_ && lesson && !locked) update((s) => logView(s, uid_, lesson.id, new Date().toISOString())); }, [uid_, lesson?.id, locked]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!user) return null;
  if (!lesson || lesson.status !== "PUBLISHED") return <EmptyState title="Lesson not found" action={<Button href="/student/lessons">Back to lessons</Button>} />;
  const best = bestAttemptsByLesson(state.attempts, user.id).get(lesson.id);
  const myUploads = state.uploads.filter((u) => u.userId === user.id && u.lessonId === lesson.id);

  return (
    <>
      <Link href="/student/lessons" className="mb-3 inline-flex items-center gap-1 text-sm font-semibold text-muted hover:text-primary"><ArrowLeft size={15} aria-hidden /> All lessons</Link>
      <PageHeader title={lesson.title} sub={lesson.summary} action={<div className="flex flex-wrap items-center gap-2"><Badge tone="info">{strandName(lesson.strand)}</Badge><Badge>Grade {lesson.grade}</Badge><Badge>{lesson.minutes} min</Badge></div>} />
      {locked ? (
        <Card className="text-center">
          <Lock className="mx-auto h-8 w-8 text-warning" aria-hidden /><h2 className="mt-2 text-lg font-bold">This lesson is on the Student plan</h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-muted">Free learners can open the free lessons. In this demo you can switch plans instantly — real payments (such as M-Pesa) are not connected yet.</p>
          <Button className="mt-4" onClick={() => { update((s) => ({ ...s, users: s.users.map((u) => (u.id === user.id ? { ...u, plan: "STUDENT" } : u)) })); toast("Student plan activated (demo)."); }}>Activate Student plan (demo)</Button>
        </Card>
      ) : (
        <div className="grid gap-5 lg:grid-cols-[1.3fr_.7fr]">
          <div className="space-y-5">
            <Video url={lesson.videoUrl} />
            <Card>
              <h2 className="mb-3 flex items-center gap-2 font-bold"><Wrench size={17} className="text-primary" aria-hidden /> What you need</h2>
              <ul className="grid gap-2 text-sm sm:grid-cols-2">{lesson.materials.map((m) => <li key={m} className="flex gap-2 rounded-xl bg-bg p-3"><span aria-hidden className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-leaf" />{m}</li>)}</ul>
            </Card>
            <Card>
              <h2 className="mb-4 font-bold">Step by step</h2>
              <ol className="space-y-4">{lesson.steps.map((s, i) => (
                <li key={s.title} className="flex gap-3"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-primary text-sm font-extrabold text-bg">{i + 1}</span><div><p className="font-semibold">{s.title}</p><p className="mt-0.5 text-sm leading-6 text-muted">{s.body}</p></div></li>
              ))}</ol>
            </Card>
            <Card className="border-warning/30 bg-warning/5">
              <h2 className="mb-2 flex items-center gap-2 font-bold"><ShieldAlert size={17} className="text-warning" aria-hidden /> Good practice and safety</h2>
              <ul className="list-disc space-y-1 pl-5 text-sm leading-6 text-muted">{lesson.practices.map((p) => <li key={p}>{p}</li>)}</ul>
            </Card>
          </div>
          <div className="space-y-5">
            <Card className="border-primary/30 bg-primary/5">
              <h2 className="flex items-center gap-2 font-bold"><ClipboardCheck size={17} className="text-primary" aria-hidden /> Show what you understand</h2>
              <p className="mt-1 text-sm text-muted">{lesson.questions.length} questions including a real-life scenario. Points reward understanding and improvement.</p>
              {best && <p className="mt-3 flex items-center gap-2 text-sm">Best so far: <strong>{best.percent}%</strong> <LevelBadge level={effectiveLevel(best)} /></p>}
              <Button href={`/student/assess/${lesson.id}`} className="mt-3 w-full">{best ? "Retake assessment" : "Take the assessment"}</Button>
            </Card>
            <Card>
              <h2 className="flex items-center gap-2 font-bold"><Camera size={17} className="text-primary" aria-hidden /> Practical task</h2>
              <p className="mt-2 text-sm font-semibold">{lesson.practical.title}</p>
              <p className="mt-1 text-sm leading-6 text-muted">{lesson.practical.instructions}</p>
              {myUploads.length > 0 && <p className="mt-2 text-xs text-muted">You have {myUploads.length} upload{myUploads.length > 1 ? "s" : ""} for this lesson.</p>}
              <Button href={`/student/practicals?lesson=${lesson.id}`} variant="secondary" className="mt-3 w-full">Upload my practical</Button>
            </Card>
          </div>
        </div>
      )}
    </>
  );
}
