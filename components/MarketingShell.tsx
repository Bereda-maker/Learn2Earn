"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowRight, LayoutDashboard, LogOut, Menu, X } from "lucide-react";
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

const desktopLink = (active: boolean) =>
  `relative flex min-h-12 items-center whitespace-nowrap px-2.5 text-[13px] font-semibold transition-colors after:absolute after:bottom-1.5 after:left-2.5 after:right-2.5 after:h-0.5 after:origin-center after:rounded-full after:bg-primary after:transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
    active ? "text-primary after:scale-x-100" : "text-muted after:scale-x-0 hover:text-primary hover:after:scale-x-100"
  }`;

const mobileLink = (active: boolean) =>
  `flex min-h-12 items-center border-l-2 px-4 text-[15px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
    active ? "border-primary bg-primary/5 text-primary" : "border-transparent text-text hover:border-primary/40 hover:bg-surface hover:text-primary"
  }`;

const primaryAction = "inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-bg shadow-sm transition hover:-translate-y-0.5 hover:bg-primary-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg";
const secondaryAction = "inline-flex min-h-11 items-center justify-center rounded-xl border border-border bg-surface px-4 py-2.5 text-sm font-semibold text-text transition hover:border-primary/30 hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent";

export function MarketingShell({ children }: { children: React.ReactNode }) {
  const { user, logout } = useStore();
  const router = useRouter();
  const path = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLElement>(null);
  const wasOpenRef = useRef(false);

  const isActive = (href: string) => path === href || (href !== "/" && path.startsWith(`${href}/`));

  useEffect(() => {
    if (!menuOpen) {
      if (wasOpenRef.current) menuButtonRef.current?.focus();
      wasOpenRef.current = false;
      return;
    }

    wasOpenRef.current = true;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setMenuOpen(false);
        return;
      }
      if (event.key !== "Tab" || !drawerRef.current) return;

      const focusable = Array.from(
        drawerRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.offsetParent !== null);
      if (focusable.length === 0) {
        event.preventDefault();
        drawerRef.current.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  useEffect(() => {
    setMenuOpen(false);
  }, [path]);

  useEffect(() => {
    const desktopLayout = window.matchMedia("(min-width: 1024px)");
    const closeOnDesktop = (event: MediaQueryListEvent) => {
      if (event.matches) setMenuOpen(false);
    };
    desktopLayout.addEventListener("change", closeOnDesktop);
    if (desktopLayout.matches) setMenuOpen(false);
    return () => desktopLayout.removeEventListener("change", closeOnDesktop);
  }, []);

  const signOut = () => {
    logout();
    router.push("/");
  };

  return (
    <div className="min-h-screen">
      <header
        inert={menuOpen}
        className="sticky top-0 z-30 border-b border-border/80 bg-bg/95 backdrop-blur-md"
      >
        <div className="mx-auto max-w-[1440px]">
          <div className="flex h-[68px] items-center justify-between gap-3 px-4 sm:px-6 lg:hidden">
            <Logo />
            <div className="flex shrink-0 items-center gap-1.5">
              <ThemeToggle variant="header" />
              <button
                ref={menuButtonRef}
                type="button"
                aria-label="Open navigation menu"
                aria-haspopup="dialog"
                aria-expanded={menuOpen}
                aria-controls="mobile-navigation-drawer"
                onClick={() => setMenuOpen(true)}
                className="grid h-10 w-10 place-items-center rounded-full border border-border/80 text-primary transition-colors hover:border-primary/30 hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <Menu size={19} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="hidden h-[76px] items-center justify-between gap-4 px-5 lg:flex xl:px-8">
            <Logo />
            <nav aria-label="Main navigation" className="flex min-w-0 flex-1 items-center justify-center">
              {links.map(({ href, label }) => {
                const active = isActive(href);
                return (
                  <Link key={href} href={href} aria-current={active ? "page" : undefined} className={desktopLink(active)}>
                    {label}
                  </Link>
                );
              })}
            </nav>
            <div className="flex shrink-0 items-center gap-1.5">
              <ThemeToggle variant="header" />
              {user ? (
                <>
                  <Link href={homeFor(user.role)} className={primaryAction}>
                    <LayoutDashboard size={16} aria-hidden="true" />
                    My dashboard
                  </Link>
                  <button
                    type="button"
                    onClick={signOut}
                    aria-label="Log out"
                    className="grid h-10 w-10 place-items-center rounded-full text-muted transition-colors hover:bg-error/10 hover:text-error focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    <LogOut size={18} aria-hidden="true" />
                  </button>
                </>
              ) : (
                <>
                  <Link href="/login" className="rounded-lg px-3 py-2 text-sm font-semibold text-text transition-colors hover:bg-surface hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
                    Log in
                  </Link>
                  <Link href="/login?mode=signup" className={primaryAction}>
                    Start free
                    <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      <div
        aria-hidden={!menuOpen}
        inert={!menuOpen}
        className={`fixed inset-0 z-50 overflow-hidden bg-[rgba(8,24,12,0.36)] backdrop-blur-[2px] transition-opacity duration-200 motion-reduce:transition-none lg:hidden ${menuOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"}`}
        onClick={() => { if (menuOpen) setMenuOpen(false); }}
      >
          <aside
            ref={drawerRef}
            id="mobile-navigation-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Learn2Earn navigation"
            tabIndex={-1}
            onClick={(event) => event.stopPropagation()}
            className={`absolute inset-y-0 right-0 flex w-[min(88vw,24rem)] flex-col overflow-y-auto border-l border-border bg-bg shadow-2xl transition-transform duration-300 ease-out motion-reduce:transition-none ${menuOpen ? "translate-x-0" : "translate-x-full"}`}
          >
            <div className="flex min-h-[76px] items-center justify-between border-b border-border px-5">
              <Logo />
              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close navigation menu"
                className="grid h-10 w-10 place-items-center rounded-full border border-border text-primary transition-colors hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <X size={19} aria-hidden="true" />
              </button>
            </div>

            <div className="px-5 pb-2 pt-7">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-muted">Explore Learn2Earn</p>
            </div>
            <nav aria-label="Mobile navigation" className="px-5">
              {links.map(({ href, label }) => {
                const active = isActive(href);
                return (
                  <Link
                    key={href}
                    href={href}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setMenuOpen(false)}
                    className={mobileLink(active)}
                  >
                    {label}
                  </Link>
                );
              })}
            </nav>

            <div className="mt-7 grid gap-3 px-5">
              {user ? (
                <>
                  <Link href={homeFor(user.role)} onClick={() => setMenuOpen(false)} className={primaryAction}>
                    <LayoutDashboard size={16} aria-hidden="true" />
                    My dashboard
                  </Link>
                  <button type="button" onClick={signOut} className={secondaryAction}>
                    <LogOut size={16} aria-hidden="true" className="mr-2" />
                    Log out
                  </button>
                </>
              ) : (
                <>
                  <Link href="/login" onClick={() => setMenuOpen(false)} className={secondaryAction}>
                    Log in
                  </Link>
                  <Link href="/login?mode=signup" onClick={() => setMenuOpen(false)} className={primaryAction}>
                    Start free
                    <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                </>
              )}
            </div>

            <div className="mt-auto border-t border-border px-5 py-6">
              <p className="text-sm font-semibold text-primary"><Wordmark /> <span className="text-muted">· {TAGLINE}</span></p>
              <p className="mt-1 text-xs text-muted">Practical agricultural learning, built around doing.</p>
            </div>
          </aside>
      </div>

      <div inert={menuOpen}>
        {children}
        <footer className="mt-20 overflow-hidden border-t border-primary/30 bg-[#073a1c] py-12 text-white sm:py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-x-10 gap-y-10 md:grid-cols-2 lg:grid-cols-[1.15fr_1.65fr_0.8fr_1fr]">
              <div>
                <Link href="/" aria-label="Learn2Earn home" className="inline-flex rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
                  <Wordmark className="font-extrabold text-white" />
                </Link>
                <p className="mt-3 max-w-xs text-sm font-semibold text-white/80">{TAGLINE}</p>
                <p className="mt-2 max-w-xs text-sm leading-6 text-white/65">Practical agricultural learning that helps learners build confidence by doing.</p>
              </div>

              <div>
                <h2 className="text-xs font-extrabold uppercase tracking-[0.16em] text-accent">Learning features</h2>
                <ul className="mt-4 grid gap-x-5 gap-y-3 text-sm text-white/75 sm:grid-cols-2">
                  {[
                    "Practical video lessons",
                    "Scenario-based assessments",
                    "Hands-on photo and video projects",
                    "Instant feedback and retries",
                    "Competency progress tracking",
                    "Points, badges and rewards",
                    "Teacher review and feedback",
                    "Parent progress updates",
                  ].map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />{feature}</li>
                  ))}
                </ul>
              </div>

              <nav aria-label="Footer navigation">
                <h2 className="text-xs font-extrabold uppercase tracking-[0.16em] text-accent">Explore</h2>
                <ul className="mt-4 space-y-3 text-sm text-white/75">
                  {([
                    ["/features", "Features"],
                    ["/how-it-works", "How it works"],
                    ["/pricing", "Pricing"],
                    ["/about", "About us"],
                    ["/faq", "FAQs"],
                    ["/contact", "Contact"],
                  ] as const).map(([href, label]) => <li key={href}><Link href={href} className="transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">{label}</Link></li>)}
                </ul>
              </nav>

              <div>
                <h2 className="text-xs font-extrabold uppercase tracking-[0.16em] text-accent">Get started</h2>
                <p className="mt-4 text-sm leading-6 text-white/75">Turn agricultural knowledge into practical skills, one step at a time.</p>
                <Link href="/login?mode=signup" className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-bold text-[#241600] shadow-sm transition hover:-translate-y-0.5 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-[#073a1c]">
                  Start learning <ArrowRight size={15} aria-hidden="true" />
                </Link>
                <p className="mt-3 text-sm text-white/65">Already a member? <Link href="/login" className="font-semibold text-white underline decoration-white/40 underline-offset-4 hover:text-accent">Log in</Link></p>
              </div>
            </div>

            <div className="mt-10 flex flex-col gap-3 border-t border-white/15 pt-5 text-xs text-white/60 sm:flex-row sm:items-center sm:justify-between">
              <p>© {new Date().getFullYear()} <Wordmark className="font-bold text-white/80" /> · {TAGLINE}</p>
              <p className="flex gap-5"><Link href="/privacy" className="hover:text-accent">Privacy</Link><Link href="/contact" className="hover:text-accent">Contact</Link></p>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
