"use client";
import Link from "next/link";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import type { Level } from "../lib/types";
import { LEVELS } from "../lib/scoring";

export const cx = (...a: (string | false | null | undefined)[]) => a.filter(Boolean).join(" ");

export function Card({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cx("min-w-0 rounded-2xl border border-border bg-surface p-4 shadow-card sm:p-5", className)}>{children}</div>;
}

type BtnProps = { href?: string; variant?: "primary" | "secondary" | "ghost" | "danger" | "accent"; loading?: boolean } & React.ButtonHTMLAttributes<HTMLButtonElement>;
export function Button({ href, variant = "primary", loading, className, children, ...p }: BtnProps) {
  const c = cx(
    "inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
    variant === "primary" && "bg-primary text-bg hover:bg-primary-light",
    variant === "accent" && "bg-accent text-[#2a1800] hover:brightness-95",
    variant === "secondary" && "border border-border bg-surface hover:bg-border/40",
    variant === "ghost" && "hover:bg-border/40",
    variant === "danger" && "bg-error text-white hover:brightness-95",
    className,
  );
  if (href) return <Link href={href} className={c}>{children}</Link>;
  return <button className={c} disabled={loading || p.disabled} {...p}>{loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}{children}</button>;
}

type Tone = "muted" | "success" | "warning" | "error" | "info" | "accent";
export function Badge({ children, tone = "muted", className }: { children: React.ReactNode; tone?: Tone; className?: string }) {
  const t = { muted: "bg-border/60 text-muted", success: "bg-success/15 text-success", warning: "bg-warning/15 text-warning", error: "bg-error/15 text-error", info: "bg-info/15 text-info", accent: "bg-accent/20 text-warning" }[tone];
  return <span className={cx("inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold", t, className)}>{children}</span>;
}

export function LevelBadge({ level, long }: { level: Level | null | undefined; long?: boolean }) {
  if (!level) return <Badge>Not started</Badge>;
  return <Badge tone={LEVELS[level].tone} className="" >{long ? `${level} · ${LEVELS[level].label}` : level}</Badge>;
}

export function Progress({ value, label, tone = "primary" }: { value: number; label?: string; tone?: "primary" | "warning" | "error" | "accent" }) {
  const v = Math.max(0, Math.min(100, value));
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={v} aria-valuemin={0} aria-valuemax={100} className="h-2 w-full rounded-full bg-border">
      <div className={cx("h-2 rounded-full transition-all", tone === "primary" ? "bg-leaf" : tone === "warning" ? "bg-warning" : tone === "accent" ? "bg-accent" : "bg-error")} style={{ width: `${v}%` }} />
    </div>
  );
}

export const toneForPercent = (v: number | null) => (v == null ? "primary" : v < 40 ? "error" : v < 60 ? "warning" : "primary") as "primary" | "warning" | "error";

export function PageHeader({ title, sub, action }: { title: string; sub?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b border-border/80 pb-5">
      <div className="min-w-0">
        <p className="mb-1 text-[10px] font-bold uppercase tracking-[.18em] text-secondary">Learn2Earn workspace</p>
        <h1 className="text-balance text-[clamp(1.75rem,3.2vw,2.45rem)] font-semibold leading-[1.08] tracking-tight">{title}</h1>
        {sub && <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted">{sub}</p>}
      </div>
      {action}
    </div>
  );
}

export function Stat({ label, value, hint, icon }: { label: string; value: React.ReactNode; hint?: string; icon?: React.ReactNode }) {
  return (
    <Card className="relative overflow-hidden">
      <div className="flex items-start justify-between gap-2">
        <p className="text-[11px] font-bold uppercase tracking-[.12em] text-muted">{label}</p>
        {icon && <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary/8 text-primary" aria-hidden>{icon}</span>}
      </div>
      <p className="mt-2 text-[1.8rem] font-semibold leading-none tabular-nums tracking-tight">{value}</p>
      {hint && <p className="mt-2 text-xs leading-relaxed text-muted">{hint}</p>}
    </Card>
  );
}

export function EmptyState({ title, body, action }: { title: string; body?: string; action?: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-border bg-bg/60 p-8 text-center">
      <p className="font-editorial text-lg font-semibold">{title}</p>
      {body && <p className="mt-1 text-sm text-muted">{body}</p>}
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </div>
  );
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: (id: string) => React.ReactNode }) {
  const id = "f-" + label.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium">{label}</label>
      {children(id)}
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}
export const inputCls = "min-h-[44px] w-full rounded-xl border border-border bg-surface px-3 py-2.5 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1";

export function Modal({ open, title, onClose, children, wide }: { open: boolean; title: string; onClose: () => void; children: React.ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.querySelector<HTMLElement>("input,textarea,select,button")?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("keydown", onKey); prev?.focus(); };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center overflow-y-auto bg-black/50 p-4 sm:items-center" onClick={onClose}>
      <div ref={ref} role="dialog" aria-modal="true" aria-label={title} className={cx("w-full rounded-card bg-surface p-5 shadow-card sm:p-6", wide ? "max-w-2xl" : "max-w-md")} onClick={(e) => e.stopPropagation()}>
        <h2 className="text-lg font-bold">{title}</h2>
        <div className="mt-3">{children}</div>
      </div>
    </div>
  );
}

type Toast = { id: number; text: string; tone: "success" | "error" | "info" };
const ToastCtx = createContext<(text: string, tone?: Toast["tone"]) => void>(() => {});
export const useToast = () => useContext(ToastCtx);
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<Toast[]>([]);
  const push = useCallback((text: string, tone: Toast["tone"] = "success") => {
    const id = Date.now() + Math.random();
    setItems((i) => [...i, { id, text, tone }]);
    setTimeout(() => setItems((i) => i.filter((t) => t.id !== id)), 4500);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div aria-live="polite" className="fixed bottom-20 right-4 z-[60] max-w-[calc(100vw-2rem)] space-y-2 md:bottom-4">
        {items.map((t) => <div key={t.id} className={cx("rounded-xl px-4 py-3 text-sm font-medium text-white shadow-card", t.tone === "success" ? "bg-success" : t.tone === "error" ? "bg-error" : "bg-info")}>{t.text}</div>)}
      </div>
    </ToastCtx.Provider>
  );
}

export const fmtDate = (iso: string) => new Date(iso).toLocaleDateString("en-KE", { day: "numeric", month: "short", year: "numeric" });
export const fmtKes = (n: number) => (n === 0 ? "Free" : `KES ${n.toLocaleString("en-KE")}`);
export const ago = (iso: string, now = Date.now()) => {
  const d = Math.floor((now - new Date(iso).getTime()) / 86_400_000);
  return d <= 0 ? "today" : d === 1 ? "yesterday" : `${d} days ago`;
};
