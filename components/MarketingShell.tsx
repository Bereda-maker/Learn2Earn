"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, LogOut } from "lucide-react";
import { Logo, Wordmark, TAGLINE } from "./Logo";
import { ThemeToggle } from "./Controls";
import { useStore } from "../lib/store";

const links = [
  { href: "/", label: "Home" },
  { href: "/features", label: "Features" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/pricing", label: "Pricing" },
  { href: "/faq", label: "FAQ" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];
export const homeFor = (role: string) => ({ STUDENT: "/student", TEACHER: "/teacher", PARENT: "/parent", ADMIN: "/admin" }[role] ?? "/login");
const cta = "inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-bg shadow-md transition hover:-translate-y-0.5 hover:bg-primary-light";

export function MarketingShell({ children }: { children: React.ReactNode }) {
  const { user, logout } = useStore();
  const router = useRouter();
  const path = usePathname();
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-border/80 bg-bg/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-5 gap-y-2 px-3 py-2.5 sm:px-5 lg:flex-nowrap lg:px-6">
          <div className="flex min-h-12 items-center"><Logo /></div>
          <nav aria-label="Main" className="hidden min-w-0 flex-1 items-center gap-0.5 overflow-x-auto rounded-full border border-border/70 bg-surface/70 p-1 lg:flex">
            {links.map(({ href, label }) => (
              <Link key={href} href={href} aria-current={path === href ? "page" : undefined} className={`shrink-0 whitespace-nowrap rounded-full px-3 py-2 text-sm font-semibold transition hover:bg-primary/10 hover:text-primary ${path === href ? "bg-primary/10 text-primary" : "text-muted"}`}>{label}</Link>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            {user ? (
              <>
                <Link href={homeFor(user.role)} className={cta}><LayoutDashboard size={16} aria-hidden /> My dashboard</Link>
                <button type="button" onClick={() => { logout(); router.push("/"); }} aria-label="Log out" className="grid min-h-11 min-w-11 place-items-center rounded-xl text-muted hover:bg-error/10 hover:text-error"><LogOut size={18} /></button>
              </>
            ) : (
              <>
                <Link href="/login" className="hidden rounded-full px-3 py-2 text-sm font-semibold hover:bg-surface sm:block">Log in</Link>
                <Link href="/login?mode=signup" className={cta}>Start free</Link>
              </>
            )}
          </div>
        </div>
        <nav aria-label="Mobile" className="flex gap-1 overflow-x-auto border-t border-border/70 bg-surface/50 px-2 py-2 text-sm lg:hidden sm:px-5">
          {links.map(({ href, label }) => (
            <Link key={href} href={href} aria-current={path === href ? "page" : undefined} className={`shrink-0 rounded-full px-3.5 py-2 font-semibold hover:bg-primary/10 hover:text-primary ${path === href ? "bg-primary/10 text-primary" : "text-muted"}`}>{label}</Link>
          ))}
        </nav>
      </header>
      <div>{children}</div>
      <footer className="mt-20 border-t border-border bg-surface/45 py-8 text-sm text-muted">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4">
          <p>© {new Date().getFullYear()} <Wordmark className="font-bold text-text" /> · {TAGLINE} · Demo release: data is stored in your browser only.</p>
          <p className="flex gap-4"><Link href="/privacy">Privacy</Link><Link href="/contact">Contact</Link></p>
        </div>
      </footer>
    </div>
  );
}
