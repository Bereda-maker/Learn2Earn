"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight, BookOpen, Camera, CalendarDays, ChevronLeft, ChevronRight, ClipboardCheck, FileQuestion, Gift,
  Home as HomeIcon, LayoutDashboard, LogOut, Megaphone, MessageSquare, ShieldCheck, TrendingUp, Trophy, Users,
  Wallet, type LucideIcon,
} from "lucide-react";
import { Logo } from "./Logo";
import { ThemeToggle } from "./Controls";
import { Skeleton } from "./Skeleton";
import { cx } from "./ui";
import { useStore } from "../lib/store";
import { pendingAttemptReviews } from "../lib/engine";
import { teacherLearners } from "../lib/derive";
import type { Role } from "../lib/types";

type Item = { href: string; label: string; mobileLabel?: string; icon: LucideIcon };
const NAV: Record<Role, Item[]> = {
  STUDENT: [
    { href: "/student", label: "Dashboard", mobileLabel: "Overview", icon: LayoutDashboard },
    { href: "/student/lessons", label: "Lessons", mobileLabel: "Learn", icon: BookOpen },
    { href: "/student/practicals", label: "My practicals", mobileLabel: "Practice", icon: Camera },
    { href: "/student/progress", label: "Progress", mobileLabel: "Progress", icon: TrendingUp },
    { href: "/student/rewards", label: "Rewards", mobileLabel: "Rewards", icon: Trophy },
  ],
  TEACHER: [
    { href: "/teacher", label: "Overview", mobileLabel: "Overview", icon: LayoutDashboard },
    { href: "/teacher/learners", label: "Learners", mobileLabel: "Learners", icon: Users },
    { href: "/teacher/reviews", label: "Reviews", mobileLabel: "Reviews", icon: ClipboardCheck },
    { href: "/teacher/activities", label: "Activities", mobileLabel: "Activities", icon: CalendarDays },
    { href: "/teacher/materials", label: "Materials", mobileLabel: "Materials", icon: BookOpen },
  ],
  PARENT: [
    { href: "/parent", label: "Overview", mobileLabel: "Overview", icon: LayoutDashboard },
    { href: "/parent/messages", label: "Messages", mobileLabel: "Messages", icon: MessageSquare },
  ],
  ADMIN: [
    { href: "/admin", label: "Overview", mobileLabel: "Overview", icon: LayoutDashboard },
    { href: "/admin/users", label: "Users & schools", mobileLabel: "Users", icon: Users },
    { href: "/admin/content", label: "Learning content", mobileLabel: "Content", icon: BookOpen },
    { href: "/admin/assessments", label: "Assessments", mobileLabel: "Assess", icon: FileQuestion },
    { href: "/admin/rewards", label: "Points & badges", mobileLabel: "Rewards", icon: Gift },
    { href: "/admin/subscriptions", label: "Subscriptions", mobileLabel: "Plans", icon: Wallet },
    { href: "/admin/communications", label: "Announcements & support", mobileLabel: "Updates", icon: Megaphone },
    { href: "/admin/security", label: "Security & access", mobileLabel: "Security", icon: ShieldCheck },
  ],
};
const ROLE_LABEL: Record<Role, string> = { STUDENT: "Learner", TEACHER: "Teacher", PARENT: "Parent", ADMIN: "Administrator" };

export function AppShell({ role, children }: { role: Role; children: React.ReactNode }) {
  const { state, ready, user, logout } = useStore();
  const path = usePathname();
  const router = useRouter();
  const mobileNavRef = useRef<HTMLDivElement>(null);
  const [collapsed, setCollapsed] = useState(false);
  const allowed = ready && user?.role === role;

  useEffect(() => {
    const container = mobileNavRef.current;
    const active = container?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!container || !active) return;
    const offset = active.getBoundingClientRect().left - container.getBoundingClientRect().left;
    container.scrollLeft += offset - (container.clientWidth - active.clientWidth) / 2;
  }, [path, role]);

  useEffect(() => { if (ready && (!user || user.role !== role)) router.replace("/login"); }, [ready, user, role, router]);

  if (!allowed || !user) return <div className="space-y-4 p-6" aria-busy="true"><Skeleton className="h-10 w-48" /><Skeleton className="h-40" /><Skeleton className="h-40" /></div>;

  const items = NAV[role];
  const mobileScrollable = items.length > 5;
  const pending = role === "TEACHER" ? state.uploads.filter((u) => u.status === "PENDING" && state.users.find((x) => x.id === u.userId)?.teacherId === user.id).length
    + pendingAttemptReviews(state, new Set(teacherLearners(state, user.id).map((l) => l.id))).length : 0;
  const isActive = (href: string) => (href === items[0]!.href ? path === href : path === href || path.startsWith(href + "/"));
  const signOut = () => { logout(); router.push("/"); };
  const initials = user.name.split(/\s+/).map((part) => part[0]).slice(0, 2).join("").toUpperCase();
  const currentLabel = items.find((item) => isActive(item.href))?.label ?? ROLE_LABEL[role];

  return (
    <div className="flex min-h-dvh min-w-0 flex-col overflow-x-clip md:flex-row">
      <aside aria-label={`${ROLE_LABEL[role]} sidebar`} className={cx("hidden shrink-0 border-r border-border/90 bg-surface px-3 py-4 transition-[width] duration-200 md:sticky md:top-0 md:flex md:h-dvh md:flex-col", collapsed ? "md:w-[76px]" : "md:w-[272px]")}>
        <div className={cx("mb-7 flex min-h-12 items-center", collapsed ? "justify-center" : "justify-between gap-2")}>
          {!collapsed && <Logo href="/" subtitle="Control centre" />}
          <button type="button" onClick={() => setCollapsed((value) => !value)} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} aria-expanded={!collapsed} title={collapsed ? "Expand sidebar" : "Collapse sidebar"} className={cx("grid h-9 w-9 shrink-0 place-items-center rounded-lg text-muted transition hover:bg-bg hover:text-text", collapsed && "mx-auto")}>
            {collapsed ? <ChevronRight size={18} aria-hidden /> : <ChevronLeft size={18} aria-hidden />}
          </button>
        </div>

        <div className={cx("mb-2 px-3 text-[10px] font-bold uppercase tracking-[.16em] text-muted", collapsed && "sr-only")}>Workspace</div>
        <nav aria-label={`${ROLE_LABEL[role]} navigation`} className="min-h-0 flex-1 space-y-1 overflow-x-hidden overflow-y-auto pr-1">
          {items.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} aria-current={isActive(href) ? "page" : undefined} aria-label={collapsed ? label : undefined} title={collapsed ? label : undefined}
              className={cx("relative flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors", collapsed && "justify-center px-0", isActive(href) ? "bg-primary text-bg shadow-sm" : "text-muted hover:bg-primary/10 hover:text-text")}>
              <Icon size={18} aria-hidden className="shrink-0" />
              <span className={cx("min-w-0 flex-1 truncate", collapsed && "sr-only")}>{label}</span>
              {href === "/teacher/reviews" && pending > 0 && (collapsed
                ? <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-accent" aria-label={`${pending} waiting`} title={`${pending} waiting`} />
                : <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-bold text-[#2a1800]" aria-label={`${pending} waiting`}>{pending}</span>)}
            </Link>
          ))}
        </nav>

        <div className="mt-4 border-t border-border pt-3">
          <Link href="/" aria-current={path === "/" ? "page" : undefined} title="View public site" aria-label="View public site"
            className={cx("mb-1 flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium text-muted transition hover:bg-primary/10 hover:text-text", collapsed && "justify-center px-0")}>
            <ArrowUpRight size={18} aria-hidden className="shrink-0" />
            <span className={cx("truncate", collapsed && "sr-only")}>View public site</span>
          </Link>
          <button type="button" onClick={signOut} title="Sign out" aria-label="Sign out" className={cx("flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-medium text-muted transition hover:bg-error/10 hover:text-error", collapsed && "justify-center px-0")}>
            <LogOut size={18} aria-hidden className="shrink-0" />
            <span className={cx("truncate", collapsed && "sr-only")}>Sign out</span>
          </button>
        </div>
      </aside>

      <div className="flex min-h-dvh min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex min-h-[68px] items-center justify-between gap-3 border-b border-border/80 bg-bg/95 px-3 backdrop-blur sm:px-5 md:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <div className="md:hidden"><Logo href="/" subtitle="Public home" /></div>
            <div className="hidden min-w-0 md:block"><p className="text-[10px] font-bold uppercase tracking-[.18em] text-muted">{ROLE_LABEL[role]} workspace</p><p className="mt-0.5 truncate text-sm font-semibold">{currentLabel}</p></div>
          </div>
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <span className="hidden max-w-48 truncate text-right text-sm font-medium sm:block">{user.name}</span>
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-border bg-surface text-xs font-bold text-primary" title={user.name} aria-label={user.name}>{initials}</span>
            <ThemeToggle variant="header" />
            <button type="button" onClick={signOut} className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-muted transition hover:bg-error/10 hover:text-error md:hidden" aria-label="Sign out"><LogOut size={18} aria-hidden /></button>
          </div>
        </header>

        <main id="main-content" className="mx-auto w-full max-w-[1440px] flex-1 px-3 pb-[calc(5rem+env(safe-area-inset-bottom))] pt-5 sm:px-5 md:px-8 md:pb-10 md:pt-8">{children}</main>

        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface pb-[env(safe-area-inset-bottom)] shadow-[0_-6px_16px_rgba(0,0,0,0.08)] md:hidden">
          <div ref={mobileNavRef} className="nav-scroll relative overflow-x-auto overscroll-x-contain">
            <nav aria-label="Learn2Earn and dashboard navigation" className={cx("flex min-h-[72px] items-stretch py-1", mobileScrollable ? "w-max min-w-full gap-1 px-2" : "w-full gap-0 px-1")}>
              <Link href="/" aria-current={path === "/" ? "page" : undefined} aria-label="Home: public homepage" title="Learn2Earn public homepage"
                className={cx("relative flex min-h-[68px] shrink-0 flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-center text-[10px] font-bold leading-3 transition-colors", mobileScrollable ? "min-w-[68px] px-1.5" : "min-w-0 flex-1 px-0.5", path === "/" ? "bg-primary text-bg shadow-sm" : "text-muted hover:bg-bg")}>
                {path === "/" && <span className="absolute inset-x-3 top-1 h-0.5 rounded-full bg-accent" aria-hidden />}
                <HomeIcon size={20} aria-hidden /><span className="min-h-6 px-0.5">Home</span>
              </Link>
              {items.map(({ href, label, mobileLabel, icon: Icon }) => (
                <Link key={href} href={href} aria-current={isActive(href) ? "page" : undefined} aria-label={label} title={label}
                  className={cx("relative flex min-h-[68px] shrink-0 flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-center text-[10px] font-bold leading-3 transition-colors", mobileScrollable ? "min-w-[68px] px-1.5" : "min-w-0 flex-1 px-0.5", isActive(href) ? "bg-primary text-bg shadow-sm" : "text-muted hover:bg-bg")}>
                  {isActive(href) && <span className="absolute inset-x-3 top-1 h-0.5 rounded-full bg-accent" aria-hidden />}
                  <Icon size={20} aria-hidden />
                  <span className="min-h-6 max-w-full break-words px-0.5">{mobileLabel ?? label}</span>
                  {href === "/teacher/reviews" && pending > 0 && <span className="absolute right-1 top-1 min-w-4 rounded-full bg-accent px-1 text-center text-[9px] font-bold leading-4 text-[#2a1800]" aria-label={`${pending} waiting`}>{pending}</span>}
                </Link>
              ))}
            </nav>
            {mobileScrollable && <span className="pointer-events-none absolute inset-y-0 right-0 flex w-7 items-center justify-center bg-gradient-to-l from-surface via-surface/90 to-transparent text-muted" aria-hidden><ChevronRight size={15} /></span>}
          </div>
        </div>
      </div>
    </div>
  );
}
