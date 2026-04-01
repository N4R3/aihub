import { Sparkles } from "lucide-react";
import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-zinc-800/80 bg-zinc-950 mt-auto">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600">
              <Sparkles size={14} className="text-white" />
            </div>
            <span className="text-sm font-bold text-white">
              AI<span className="text-indigo-400">Hub</span>
            </span>
          </div>
          <nav className="flex flex-wrap items-center justify-center gap-6">
            <Link href="/library" className="text-sm text-zinc-500 hover:text-zinc-300 transition-colors">Library</Link>
            <Link href="/compare" className="text-sm text-zinc-500 hover:text-zinc-300 transition-colors">Compare</Link>
            <Link href="/recommender" className="text-sm text-zinc-500 hover:text-zinc-300 transition-colors">Recommender</Link>
            <Link href="/prompt-builder" className="text-sm text-zinc-500 hover:text-zinc-300 transition-colors">Prompt Builder</Link>
          </nav>
          <p className="text-xs text-zinc-600">&copy; 2026 AIHub. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
