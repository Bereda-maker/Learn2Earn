"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  BookOpen, Camera, ClipboardCheck, FileQuestion, Gift, LayoutDashboard, LogOut, Megaphone, Menu, MessageSquare,
  ShieldCheck, TrendingUp, Trophy, Users, Wallet, X, CalendarDays, type LucideIcon,
} from "lucide-react";
import { Logo } from "./Logo";
import { ThemeToggle } from "./Controls";
import { Skeleton } from "./Skeleton";
import { cx } from "./ui";
import { useStore } from "../lib/store";
import { pendingAttemptReviews } from "../lib/engine";
import { teacherLearners } from "../lib/derive";
import type { Role } from "../lib/types";

type Item = { href: string; label: string; icon: LucideIcon };
const NAV: Record<Role, Item[]> = {
  STUDENT: [
    { href: "/student", label: "Dashboard", icon: LayoutDashboard },
    { href: "/student/lessons", label: "Lessons", icon: BookOpen },
    { href: "/student/practicals", label: "My practicals", icon: Camera },
    { href: "/student/progress", label: "Progress", icon: TrendingUp },
    { href: "/student/rewards", label: "Rewards", icon: Trophy },
  ],
  TEACHER: [
    { href: "/teacher", label: "Overview", icon: LayoutDashboard },
    { href: "/teacher/learners", label: "Learners", icon: Users },
    { href: "/teacher/reviews", label: "Reviews", icon: ClipboardCheck },
    { href: "/teacher/activities", label: "Activities", icon: CalendarDays },
    { href: "/teacher/materials", label: "Materials", icon: BookOpen },
  ],
  PARENT: [
    { href: "/parent", label: "Overview", icon: LayoutDashboard },
    { href: "/parent/messages", label: "Messages", icon: MessageSquare },
  ],
  ADMIN: [
    { href: "/admin", label: "Overview", icon: LayoutDashboard },
    { href: "/admin/users", label: "Users & schools", icon: Users },
    { href: "/admin/content", label: "Learning content", icon: BookOpen },
    { href: "/admin/assessments", label: "Assessments", icon: FileQuestion },
    { href: "/admin/rewards", label: "Points & badges", icon: Gift },
    { href: "/admin/subscriptions", label: "Subscriptions", icon: Wallet },
    { href: "/admin/communications", label: "Announcements & support", icon: Megaphone },
    { href: "/admin/security", label: "Security & access", icon: ShieldCheck },
  ],
};
const ROLE_LABEL: Record<Role, string> = { STUDENT: "Learner", TEACHER: "Teacher", PARENT: "Parent", ADMIN: "Administrator" };

export function AppShell({ role, children }: { role: Role; children: React.ReactNode }) {
  const { state, ready, user, logout } = useStore();
  const path = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const allowed = ready && user?.role === role;

  useEffect(() => { if (ready && (!user || user.role !== role)) router.replace("/login"); }, [ready, user, role, router]);
  useEffect(() => setOpen(false), [path]);

  if (!allowed || !user) return <div className="space-y-4 p-6" aria-busy="true"><Skeleton className="h-10 w-48" /><Skeleton className="h-40" /><Skeleton className="h-40" /></div>;

  const items = NAV[role];
  const pending = role === "TEACHER" ? state.uploads.filter((u) => u.status === "PENDING" && state.users.find((x) => x.id === u.userId)?.teacherId === user.id).length
    + pendingAttemptReviews(state, new Set(teacherLearners(state, user.id).map((l) => l.id))).length : 0;
  const isActive = (href: string) => (href === items[0]!.href ? path === href : path === href || path.startsWith(href + "/"));
  const signOut = () => { logout(); router.push("/"); };

  const NavLinks = ({ onNavigate }: { onNavigate?: () => void }) => (
    <nav aria-label={`${ROLE_LABEL[role]} navigation`} className="space-y-1">
      {items.map(({ href, label, icon: Icon }) => (
        <Link key={href} href={href} onClick={onNavigate} aria-current={isActive(href) ? "page" : undefined}
          className={cx("flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors", isActive(href) ? "bg-primary text-bg shadow-sm" : "text-muted hover:bg-primary/10 hover:text-text")}>
          <Icon size={18} aria-hidden />
          <span className="min-w-0 flex-1 truncate">{label}</span>
          {href === "/teacher/reviews" && pending > 0 && <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-bold text-[#2a1800]" aria-label={`${pending} waiting`}>{pending}</span>}
        </Link>
      ))}
    </nav>
  );

  return (
    <div className="min-h-dvh min-w-0 overflow-x-clip md:flex">
      <aside aria-label="Sidebar" className="hidden w-64 shrink-0 border-r border-border bg-surface p-4 md:sticky md:top-0 md:block md:h-dvh md:overflow-y-auto">
        <Logo href={items[0]!.href} subtitle={ROLE_LABEL[role]} />
        <div className="mt-6"><NavLinks /></div>
        <button type="button" onClick={signOut} className="mt-6 flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm text-muted hover:bg-error/10 hover:text-error"><LogOut size={18} aria-hidden /> Log out</button>
      </aside>

      {open && (
        <div className="fixed inset-0 z-50 md:hidden">
          <button type="button" aria-label="Close navigation" onClick={() => setOpen(false)} className="absolute inset-0 bg-black/40" />
          <aside className="absolute inset-y-0 left-0 w-[min(88vw,320px)] overflow-y-auto bg-surface p-5 shadow-xl">
            <div className="mb-6 flex items-center justify-between"><Logo href={items[0]!.href} subtitle={ROLE_LABEL[role]} /><button onClick={() => setOpen(false)} aria-label="Close navigation" className="rounded-lg p-2 hover:bg-bg"><X size={20} /></button></div>
            <NavLinks onNavigate={() => setOpen(false)} />
            <button type="button" onClick={signOut} className="mt-6 flex min-h-11 items-center gap-3 border-t border-border pt-4 text-sm text-muted"><LogOut size={17} /> Log out</button>
          </aside>
        </div>
      )}

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 flex min-h-16 items-center justify-between gap-3 border-b border-border bg-bg/90 px-3 backdrop-blur sm:px-5">
          <div className="flex items-center gap-2">
            <button type="button" className="grid h-10 w-10 place-items-center rounded-xl border border-border bg-surface md:hidden" onClick={() => setOpen(true)} aria-label="Open navigation"><Menu size={19} /></button>
            <div className="md:hidden"><Logo href={items[0]!.href} subtitle={ROLE_LABEL[role]} /></div>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <div className="hidden min-w-0 text-right sm:block"><p className="truncate text-sm font-semibold">{user.name}</p><p className="text-xs text-muted">{ROLE_LABEL[role]}{user.school ? ` · ${user.school}` : ""}</p></div>
            <ThemeToggle />
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-3 pb-[calc(5.5rem+env(safe-area-inset-bottom))] pt-5 sm:px-5 md:p-8">{children}</main>
      </div>

      <nav aria-label="Primary" className="fixed inset-x-0 bottom-0 z-30 flex border-t border-border bg-surface/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_20px_rgba(0,0,0,0.06)] backdrop-blur md:hidden">
        {items.slice(0, 5).map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href} aria-current={isActive(href) ? "page" : undefined} className={cx("flex min-h-14 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 px-1 text-[11px]", isActive(href) ? "font-bold text-primary" : "text-muted")}>
            <Icon size={20} aria-hidden /><span className="max-w-full truncate">{label}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}

