"use client";
import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

const apply = (dark: boolean) => {
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  document.documentElement.style.colorScheme = dark ? "dark" : "light";
};

export function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const saved = localStorage.getItem("learn2earn_theme");
    const d = saved ? saved === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
    setDark(d);
    apply(d);
  }, []);
  return (
    <button
      type="button"
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      aria-pressed={dark}
      className="grid min-h-[44px] min-w-[44px] place-items-center rounded-xl p-2 transition-colors hover:bg-border/50 focus-visible:ring-2 focus-visible:ring-primary"
      onClick={() => { const d = !dark; setDark(d); apply(d); localStorage.setItem("learn2earn_theme", d ? "dark" : "light"); }}
    >
      {dark ? <Sun size={18} aria-hidden /> : <Moon size={18} aria-hidden />}
    </button>
  );
}
