"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import {
  BookOpen, Camera, ClipboardCheck, FileQuestion, Gift, LayoutDashboard, LogOut, Megaphone, MessageSquare,
  ShieldCheck, TrendingUp, Trophy, Users, Wallet, CalendarDays, type LucideIcon,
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
  const allowed = ready && user?.role === role;

  useEffect(() => { if (ready && (!user || user.role !== role)) router.replace("/login"); }, [ready, user, role, router]);

  if (!allowed || !user) return <div className="space-y-4 p-6" aria-busy="true"><Skeleton className="h-10 w-48" /><Skeleton className="h-40" /><Skeleton className="h-40" /></div>;

  const items = NAV[role];
  const pending = role === "TEACHER" ? state.uploads.filter((u) => u.status === "PENDING" && state.users.find((x) => x.id === u.userId)?.teacherId === user.id).length
    + pendingAttemptReviews(state, new Set(teacherLearners(state, user.id).map((l) => l.id))).length : 0;
  const isActive = (href: string) => (href === items[0]!.href ? path === href : path === href || path.startsWith(href + "/"));
  const signOut = () => { logout(); router.push("/"); };
  const initials = user.name.split(/\s+/).map((part) => part[0]).slice(0, 2).join("").toUpperCase();
  const currentLabel = items.find((item) => isActive(item.href))?.label ?? ROLE_LABEL[role];

  return (
    <div className="min-h-dvh min-w-0 overflow-x-clip">
      <div className="sticky top-0 z-30">
        <header className="flex min-h-[68px] items-center gap-3 border-b border-border/80 bg-bg/95 px-3 backdrop-blur sm:px-5 md:px-8">
          <Logo href={items[0]!.href} subtitle={ROLE_LABEL[role]} />
          <div className="ml-2 hidden min-w-0 border-l border-border pl-4 md:block">
            <p className="text-[10px] font-bold uppercase tracking-[.18em] text-muted">{ROLE_LABEL[role]} workspace</p>
            <p className="mt-0.5 truncate text-sm font-semibold">{currentLabel}</p>
          </div>
          <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
            <span className="hidden truncate text-right text-sm font-medium sm:block lg:max-w-48">{user.name}</span>
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-border bg-surface text-xs font-bold text-primary" title={user.name} aria-label={user.name}>{initials}</span>
            <ThemeToggle variant="header" />
            <button type="button" onClick={signOut} className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-muted transition hover:bg-error/10 hover:text-error" aria-label="Log out"><LogOut size={18} aria-hidden /></button>
          </div>
        </header>

        <div className="hidden border-b border-border bg-surface md:block">
          <div className="nav-scroll overflow-x-auto overscroll-x-contain">
            <nav aria-label={`${ROLE_LABEL[role]} primary navigation`} className="flex min-w-max items-center gap-1 px-4 py-2 md:px-8">
              {items.map(({ href, label, icon: Icon }) => (
                <Link key={href} href={href} aria-current={isActive(href) ? "page" : undefined}
                  className={cx("flex min-h-11 shrink-0 items-center gap-2 rounded-xl px-3 text-sm font-medium transition-colors", isActive(href) ? "bg-primary text-bg shadow-sm" : "text-muted hover:bg-primary/10 hover:text-text")}>
                  <Icon size={17} aria-hidden />
                  <span className="whitespace-nowrap">{label}</span>
                  {href === "/teacher/reviews" && pending > 0 && <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-bold text-[#2a1800]" aria-label={`${pending} waiting`}>{pending}</span>}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      </div>

      <main id="main-content" className="mx-auto max-w-[1440px] px-3 pb-[calc(5rem+env(safe-area-inset-bottom))] pt-5 sm:px-5 md:px-8 md:pb-10 md:pt-8">{children}</main>

      <nav aria-label={`${ROLE_LABEL[role]} primary navigation`} className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_20px_rgba(0,0,0,0.08)] backdrop-blur md:hidden">
        <div className="nav-scroll overflow-x-auto overscroll-x-contain">
          <div className="flex min-w-full w-max items-stretch justify-start">
            {items.map(({ href, label, icon: Icon }) => (
              <Link key={href} href={href} aria-current={isActive(href) ? "page" : undefined}
                className={cx("relative flex min-h-16 min-w-[68px] shrink-0 flex-col items-center justify-center gap-1 px-2 text-[10px] font-medium", isActive(href) ? "text-primary" : "text-muted")}>
                {isActive(href) && <span className="absolute inset-x-3 top-0 h-[3px] rounded-b-full bg-accent" aria-hidden />}
                <Icon size={19} aria-hidden />
                <span className="max-w-[110px] truncate whitespace-nowrap">{label}</span>
                {href === "/teacher/reviews" && pending > 0 && <span className="absolute right-2 top-2 min-w-4 rounded-full bg-accent px-1 text-center text-[9px] font-bold leading-4 text-[#2a1800]" aria-label={`${pending} waiting`}>{pending}</span>}
              </Link>
            ))}
          </div>
        </div>
      </nav>
    </div>
  );
}
