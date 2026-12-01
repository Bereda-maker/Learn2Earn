"use client";
import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

const apply = (dark: boolean) => {
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  document.documentElement.style.colorScheme = dark ? "dark" : "light";
};

export function ThemeToggle({ variant = "default" }: { variant?: "default" | "header" }) {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const syncTheme = () => {
      const saved = localStorage.getItem("learn2earn_theme");
      const next = saved ? saved === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
      setDark(next);
      apply(next);
    };
    syncTheme();
    window.addEventListener("storage", syncTheme);
    window.addEventListener("learn2earn-theme-change", syncTheme);
    return () => {
      window.removeEventListener("storage", syncTheme);
      window.removeEventListener("learn2earn-theme-change", syncTheme);
    };
  }, []);

  const buttonClass = variant === "header"
    ? "grid h-10 w-10 shrink-0 place-items-center rounded-full border border-border/80 text-primary transition-colors hover:border-primary/30 hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
    : "grid min-h-[44px] min-w-[44px] place-items-center rounded-xl p-2 transition-colors hover:bg-border/50 focus-visible:ring-2 focus-visible:ring-primary";

  return (
    <button
      type="button"
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      aria-pressed={dark}
      className={buttonClass}
      onClick={() => {
        const next = !dark;
        setDark(next);
        apply(next);
        localStorage.setItem("learn2earn_theme", next ? "dark" : "light");
        window.dispatchEvent(new Event("learn2earn-theme-change"));
      }}
    >
      {dark ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
    </button>
  );
}
