"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sparkles, Menu, X } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/hooks/useLanguage";

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { lang, setLang } = useLanguage();
  const label = (hu: string, en: string) => (lang === "hu" ? hu : en);

  const navLinks = [
    { href: "/library", label: label("AI Konyvtar", "AI Library") },
    { href: "/compare", label: label("Osszehasonlitas", "Compare") },
    { href: "/recommender", label: label("Ajanlo", "Recommender") },
    { href: "/prompt-builder", label: label("Prompt Epito", "Prompt Builder") },
    { href: "/dashboard", label: label("Vezerlopult", "Dashboard") },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-zinc-800/80 bg-zinc-950/80 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg shadow-indigo-500/20">
              <Sparkles size={18} className="text-white" />
            </div>
            <span className="text-lg font-bold text-white">
              AI<span className="text-indigo-400">Hub</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "px-3.5 py-2 rounded-lg text-sm font-medium transition-colors",
                  pathname === link.href || pathname?.startsWith(link.href + "/")
                    ? "bg-indigo-500/15 text-indigo-400"
                    : "text-zinc-400 hover:text-white hover:bg-zinc-800/80"
                )}
              >
                {link.label}
              </Link>
            ))}
            <button
              onClick={() => setLang(lang === "hu" ? "en" : "hu")}
              className="ml-2 rounded-lg border border-zinc-700 px-2.5 py-1.5 text-xs text-zinc-300 hover:text-white hover:border-zinc-500"
            >
              {lang.toUpperCase()}
            </button>
          </nav>

          <button
            className="md:hidden p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800"
            onClick={() => setOpen(!open)}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {open && (
          <nav className="md:hidden pb-4 space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "block px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors",
                  pathname === link.href || pathname?.startsWith(link.href + "/")
                    ? "bg-indigo-500/15 text-indigo-400"
                    : "text-zinc-400 hover:text-white hover:bg-zinc-800/80"
                )}
              >
                {link.label}
              </Link>
            ))}
            <button
              onClick={() => {
                setLang(lang === "hu" ? "en" : "hu");
                setOpen(false);
              }}
              className="w-full mt-2 rounded-lg border border-zinc-700 px-3.5 py-2.5 text-left text-sm text-zinc-300 hover:text-white hover:border-zinc-500"
            >
              Language: {lang.toUpperCase()}
            </button>
          </nav>
        )}
      </div>
    </header>
  );
}
