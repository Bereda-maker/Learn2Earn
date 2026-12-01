"use client";
import { useEffect, useState } from "react";
import { Camera, Film } from "lucide-react";
import { Badge, Button, Card, EmptyState, Field, LevelBadge, PageHeader, fmtDate, inputCls, useToast } from "../../../components/ui";
import { useStore } from "../../../lib/store";
import { addUpload } from "../../../lib/engine";
import { shrinkImage } from "../../../lib/image";
import { getSupabase } from "../../../lib/supabase";

const MAX_BYTES = 15 * 1024 * 1024;

export default function Practicals() {
  const { state, user, act } = useStore();
  const toast = useToast();
  const [lessonId, setLessonId] = useState("");
  const [note, setNote] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const lessons = state.lessons.filter((l) => l.status === "PUBLISHED" && (user?.plan !== "FREE" || l.free));

  useEffect(() => { setLessonId(new URLSearchParams(window.location.search).get("lesson") ?? lessons[0]?.id ?? ""); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  if (!user) return null;
  const lesson = state.lessons.find((l) => l.id === lessonId);
  const mine = state.uploads.filter((u) => u.userId === user.id).sort((a, b) => b.at.localeCompare(a.at));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lesson) { toast("Choose a lesson.", "error"); return; }
    if (note.trim().length < 10) { toast("Tell us a little about your practical (at least 10 characters).", "error"); return; }
    if (!file) { toast("Choose a photo or video.", "error"); return; }
    if (!/^(image|video)\//.test(file.type)) { toast("Please choose an image or video file.", "error"); return; }
    if (file.size > MAX_BYTES) { toast("That file is too large (15 MB maximum).", "error"); return; }
    setBusy(true);
    try {
      const isImage = file.type.startsWith("image/");
      const preview = isImage ? await shrinkImage(file) : undefined;
      const safeName = file.name.normalize("NFKD").replace(/[^a-zA-Z0-9._-]+/g, "-").slice(-100) || "practical-upload";
      const storagePath = `${user.id}/${crypto.randomUUID()}-${safeName}`;
      const { error: uploadError } = await getSupabase().storage.from("practicals").upload(storagePath, file, { contentType: file.type, cacheControl: "3600", upsert: false });
      if (uploadError) throw uploadError;
      act((s) => { const r = addUpload(s, { userId: user.id, lessonId: lesson.id, at: new Date().toISOString(), note: note.trim(), fileName: file.name, fileType: isImage ? "image" : "video", preview, storagePath }); return { state: r.state, result: r.upload }; });
      setNote(""); setFile(null); (document.getElementById("file") as HTMLInputElement | null)?.value && ((document.getElementById("file") as HTMLInputElement).value = "");
      toast("Practical uploaded. Your teacher will review it.");
    } catch (err) { toast(err instanceof Error ? err.message : "Upload failed.", "error"); }
    finally { setBusy(false); }
  };

  return (
    <>
      <PageHeader title="My practicals" sub="Show your practical work with a photo or video. Your teacher reviews it and gives feedback." />
      <div className="grid gap-5 lg:grid-cols-[.9fr_1.1fr]">
        <Card>
          <form onSubmit={submit} className="space-y-4" noValidate>
            <h2 className="flex items-center gap-2 font-bold"><Camera size={17} className="text-primary" aria-hidden /> New upload</h2>
            <Field label="Lesson">{(id) => <select id={id} className={inputCls} value={lessonId} onChange={(e) => setLessonId(e.target.value)}>{lessons.map((l) => <option key={l.id} value={l.id}>{l.title}</option>)}</select>}</Field>
            {lesson && <div className="rounded-xl bg-primary/5 p-3 text-sm"><p className="font-semibold">{lesson.practical.title}</p><p className="mt-1 leading-6 text-muted">{lesson.practical.instructions}</p></div>}
            <Field label="Photo or video" hint="Up to 15 MB. Files are stored privately; avoid showing faces or personal details.">{() => <input id="file" type="file" accept="image/jpeg,image/png,image/webp,image/heic,video/mp4,video/quicktime,video/webm" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="block w-full text-sm file:mr-3 file:rounded-xl file:border-0 file:bg-primary file:px-4 file:py-2.5 file:font-semibold file:text-bg" />}</Field>
            <Field label="What did you do?">{(id) => <textarea id={id} rows={4} className={inputCls} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Describe what you made or tested and what you learned." />}</Field>
            <Button type="submit" loading={busy}>Upload practical</Button>
          </form>
        </Card>
        <div className="space-y-4">
          {mine.length === 0 ? <EmptyState title="No practicals yet" body="Complete the practical task from a lesson and upload your evidence here." /> : mine.map((u) => (
            <Card key={u.id}>
              <div className="flex gap-3">
                {u.fileType === "image" && u.preview ? <img src={u.preview} alt={`Upload: ${u.fileName}`} className="h-24 w-24 shrink-0 rounded-xl object-cover" /> : <div className="grid h-24 w-24 shrink-0 place-items-center rounded-xl bg-border/50 text-muted" aria-label={u.fileType === "video" ? "Video upload" : "No preview"}>{u.fileType === "video" ? <Film aria-hidden /> : <Camera aria-hidden />}</div>}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2"><p className="font-semibold">{state.lessons.find((l) => l.id === u.lessonId)?.practical.title ?? u.lessonId}</p><Badge tone={u.status === "APPROVED" ? "success" : u.status === "REVISE" ? "warning" : "muted"}>{u.status === "APPROVED" ? "Approved" : u.status === "REVISE" ? "Please improve" : "Waiting for review"}</Badge>{u.level && <LevelBadge level={u.level} />}</div>
                  <p className="mt-1 text-sm text-muted">{u.note}</p><p className="mt-1 text-xs text-muted">{fmtDate(u.at)} · {u.fileName}</p>
                  {u.teacherComment && <p className="mt-2 rounded-xl bg-bg p-2.5 text-sm"><strong>Teacher:</strong> {u.teacherComment}</p>}
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </>
  );
}
