import Image from "next/image";
import Link from "next/link";

export const APP_NAME = "Learn2Earn";
export const TAGLINE = "Learn. Create. Earn.";

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={className}>
      Learn<span className="text-accent">2</span>Earn
    </span>
  );
}

export function Logo({ href = "/", subtitle }: { href?: string; subtitle?: string }) {
  return (
    <Link href={href} aria-label="Learn2Earn home" className="group flex min-w-[132px] shrink-0 items-center gap-2.5 rounded-2xl">
      <span className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-2xl border border-border shadow-sm transition-all duration-300 group-hover:-rotate-2 group-hover:shadow-md">
        <Image src="/images/emblem-light.png" alt="" aria-hidden width={96} height={96} priority className="h-full w-full object-cover dark:hidden" />
        <Image src="/images/emblem-dark.png" alt="" aria-hidden width={96} height={96} priority className="hidden h-full w-full object-cover dark:block" />
      </span>
      <span className="flex min-w-0 flex-col leading-tight">
        <Wordmark className="text-[1.2rem] font-extrabold tracking-tight text-primary sm:text-xl" />
        <span className="hidden text-[0.6rem] font-bold uppercase tracking-[0.13em] text-muted min-[400px]:block">{subtitle ?? TAGLINE}</span>
      </span>
    </Link>
  );
}
