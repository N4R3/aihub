import Link from "next/link";
import {
  Sparkles,
  Search,
  ArrowRightLeft,
  Lightbulb,
  MessageSquareText,
  ArrowRight,
  Zap,
  Shield,
  Star,
} from "lucide-react";
import { tools } from "@/lib/data";

const features = [
  {
    icon: Search,
    title: "AI Library",
    desc: "Browse 25+ AI tools with filters for category, pricing, privacy, and more.",
    href: "/library",
    color: "from-indigo-500 to-blue-600",
  },
  {
    icon: ArrowRightLeft,
    title: "Compare Tools",
    desc: "Side-by-side comparison of up to 4 AI tools across key dimensions.",
    href: "/compare",
    color: "from-violet-500 to-purple-600",
  },
  {
    icon: Lightbulb,
    title: "Task Recommender",
    desc: "Tell us your task and preferences — we'll find the best AI tools for you.",
    href: "/recommender",
    color: "from-amber-500 to-orange-600",
  },
  {
    icon: MessageSquareText,
    title: "Prompt Builder",
    desc: "Build structured prompts for any AI tool without writing from scratch.",
    href: "/prompt-builder",
    color: "from-emerald-500 to-teal-600",
  },
];

const stats = [
  { value: "75+", label: "AI Tools", icon: Zap },
  { value: "12", label: "Categories", icon: Star },
  { value: "100%", label: "Free to Use", icon: Shield },
];

type Tier = "S" | "A" | "B" | "C";

const TIER_META: Record<Tier, { label: string; color: string; border: string; bg: string; chip: string; glow: string }> = {
  S: {
    label: "S — Elite",
    color: "text-yellow-300",
    border: "border-yellow-500/40",
    bg: "bg-yellow-500/5",
    chip: "border-yellow-500/30 bg-yellow-500/10 text-yellow-200 hover:border-yellow-400/60 hover:bg-yellow-500/20",
    glow: "shadow-yellow-500/10",
  },
  A: {
    label: "A — Excellent",
    color: "text-indigo-300",
    border: "border-indigo-500/40",
    bg: "bg-indigo-500/5",
    chip: "border-indigo-500/30 bg-indigo-500/10 text-indigo-200 hover:border-indigo-400/60 hover:bg-indigo-500/20",
    glow: "shadow-indigo-500/10",
  },
  B: {
    label: "B — Good",
    color: "text-emerald-300",
    border: "border-emerald-500/40",
    bg: "bg-emerald-500/5",
    chip: "border-emerald-500/30 bg-emerald-500/10 text-emerald-200 hover:border-emerald-400/60 hover:bg-emerald-500/20",
    glow: "shadow-emerald-500/10",
  },
  C: {
    label: "C — Specialist",
    color: "text-zinc-400",
    border: "border-zinc-700/60",
    bg: "bg-zinc-800/30",
    chip: "border-zinc-700 bg-zinc-800/50 text-zinc-300 hover:border-zinc-500 hover:bg-zinc-800",
    glow: "",
  },
};

function TierListSection() {
  const tiers: Tier[] = ["S", "A", "B", "C"];
  const byTier = tiers.map((tier) => ({
    tier,
    items: tools
      .filter((t) => t.tier === tier)
      .sort((a, b) => (a.overallRank ?? 999) - (b.overallRank ?? 999)),
  }));

  return (
    <section className="relative py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <h2 className="text-3xl sm:text-4xl font-bold text-white">AI Tool Tier List</h2>
          <p className="mt-4 text-zinc-400 max-w-xl mx-auto">
            75 tools ranked by overall quality, impact, and versatility. Click any tool to explore it.
          </p>
        </div>

        <div className="space-y-4">
          {byTier.map(({ tier, items }) => {
            const meta = TIER_META[tier];
            return (
              <div
                key={tier}
                className={`rounded-2xl border ${meta.border} ${meta.bg} shadow-lg ${meta.glow} overflow-hidden`}
              >
                <div className="flex flex-col sm:flex-row">
                  {/* Tier badge column */}
                  <div className={`flex items-center justify-center sm:w-20 py-4 sm:py-6 border-b sm:border-b-0 sm:border-r ${meta.border}`}>
                    <div className="text-center">
                      <div className={`text-3xl font-black ${meta.color}`}>{tier}</div>
                      <div className="text-xs text-zinc-500 mt-0.5 hidden sm:block">
                        {tier === "S" ? "Elite" : tier === "A" ? "Excellent" : tier === "B" ? "Good" : "Specialist"}
                      </div>
                    </div>
                  </div>
                  {/* Tool chips */}
                  <div className="flex flex-wrap gap-2 p-4 sm:p-5 flex-1 items-start content-start">
                    {items.map((tool, idx) => (
                      <Link
                        key={tool.id}
                        href={`/library/${tool.slug}`}
                        className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-sm font-medium transition-all duration-150 ${meta.chip}`}
                      >
                        <span className="text-xs opacity-50">#{tool.overallRank ?? idx + 1}</span>
                        {tool.name}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-8 text-center">
          <Link
            href="/library"
            className="inline-flex items-center gap-2 text-sm text-zinc-500 hover:text-indigo-400 transition-colors"
          >
            Browse full library with filters <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </section>
  );
}

export default function HomePage() {
  return (
    <div className="relative">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(99,102,241,0.15),transparent_60%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,rgba(139,92,246,0.1),transparent_60%)]" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-24 pb-20 text-center">
          <div className="animate-fade-in-up inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-4 py-1.5 mb-8">
            <Sparkles size={14} className="text-indigo-400 animate-pulse-slow" />
            <span className="text-sm font-medium text-indigo-400">
              Discover the right AI for every task
            </span>
          </div>

          <h1 className="animate-fade-in-up stagger-1 text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight">
            <span className="text-white">Your AI Tool </span>
            <span className="bg-gradient-to-r from-indigo-400 via-violet-400 to-purple-400 bg-clip-text text-transparent">
              Command Center
            </span>
          </h1>

          <p className="animate-fade-in-up stagger-2 mt-6 text-lg sm:text-xl text-zinc-400 max-w-2xl mx-auto leading-relaxed">
            Explore, compare, and choose from the best AI tools. Get personalized
            recommendations and build better prompts — all in one place.
          </p>

          <div className="animate-fade-in-up stagger-3 mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/library"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 hover:scale-[1.02] hover:brightness-110 transition-all duration-200"
            >
              Explore AI Library
              <ArrowRight size={16} />
            </Link>
            <Link
              href="/recommender"
              className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900 px-7 py-3.5 text-sm font-semibold text-zinc-300 hover:bg-zinc-800 hover:text-white hover:scale-[1.02] transition-all duration-200"
            >
              Get Recommendations
            </Link>
          </div>

          {/* Stats */}
          <div className="mt-20 grid grid-cols-3 gap-8 max-w-md mx-auto">
            {stats.map((s) => (
              <div key={s.label} className="text-center">
                <s.icon size={20} className="text-indigo-400 mx-auto mb-2" />
                <div className="text-2xl font-bold text-white">{s.value}</div>
                <div className="text-xs text-zinc-500 mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="relative py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-white">
              Everything you need to navigate the AI landscape
            </h2>
            <p className="mt-4 text-zinc-400 max-w-xl mx-auto">
              Four powerful tools to help you find, compare, and use AI effectively.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f, i) => (
              <Link
                key={f.href}
                href={f.href}
                className={`group relative rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6 hover:border-indigo-500/30 hover:bg-zinc-900 hover:-translate-y-1 hover:shadow-xl hover:shadow-indigo-500/5 transition-all duration-300 animate-fade-in-up stagger-${i + 1}`}
              >
                <div
                  className={`inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${f.color} mb-4 shadow-lg`}
                >
                  <f.icon size={20} className="text-white" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2 group-hover:text-indigo-400 transition-colors">
                  {f.title}
                </h3>
                <p className="text-sm text-zinc-400 leading-relaxed">{f.desc}</p>
                <div className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-indigo-400 opacity-0 group-hover:opacity-100 transition-opacity">
                  Explore <ArrowRight size={14} />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Tier List */}
      <TierListSection />

      {/* CTA */}
      <section className="py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="relative rounded-3xl border border-zinc-800 bg-gradient-to-br from-zinc-900 via-zinc-900 to-indigo-950/30 p-12 text-center overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(99,102,241,0.08),transparent_70%)]" />
            <div className="relative">
              <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
                Ready to find your perfect AI tool?
              </h2>
              <p className="text-zinc-400 mb-8 max-w-lg mx-auto">
                Stop guessing. Start with the Task Recommender to get personalized suggestions in seconds.
              </p>
              <Link
                href="/recommender"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 hover:brightness-110 transition-all"
              >
                Get Started <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
