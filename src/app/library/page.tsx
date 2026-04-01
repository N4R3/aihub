"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { Search, SlidersHorizontal, X, LayoutGrid, List } from "lucide-react";
import { tools, RATING_MAX } from "@/lib/data";
import { Category, Pricing, PrivacyLevel, Task } from "@/lib/types";
import { categoryLabel, pricingLabel, cn } from "@/lib/utils";
import { ToolCard } from "@/components/ToolCard";
import { useFavorites } from "@/hooks/useFavorites";

const categories: Category[] = [
  "chatbot", "writing", "coding", "image", "video", "audio",
  "research", "productivity", "design", "data", "marketing", "education",
];
const pricingOptions: Pricing[] = ["free", "freemium", "paid", "enterprise"];
const privacyOptions: PrivacyLevel[] = ["high", "medium", "low"];
const taskOptions: Task[] = [
  "writing",
  "coding",
  "research",
  "design",
  "presentations",
  "automation",
  "marketing",
  "studying",
];

export default function LibraryPage() {
  const { toggle, isFavorite } = useFavorites();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string>("");
  const [pricing, setPricing] = useState<string>("");
  const [privacy, setPrivacy] = useState<string>("");
  const [task, setTask] = useState<string>("");
  const [sortBy, setSortBy] = useState("relevance");
  const [minQuality, setMinQuality] = useState(0);
  const [minSpeed, setMinSpeed] = useState(0);
  const [minEase, setMinEase] = useState(0);
  const [freeTier, setFreeTier] = useState(false);
  const [euCompliant, setEuCompliant] = useState(false);
  const [beginnerFriendly, setBeginnerFriendly] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [radarItems, setRadarItems] = useState<
    Array<{ id: string; name: string; provider: string; score: number; reason: string; url: string }>
  >([]);
  const [radarLoading, setRadarLoading] = useState(false);

  const filtered = useMemo(() => {
    const base = tools.filter((t) => {
      if (search) {
        const q = search.toLowerCase();
        const haystack = [
          t.name,
          t.description,
          t.longDescription,
          t.pricingDetails,
          t.website,
          ...t.tags,
          ...t.useCases,
          ...t.strengths,
          ...t.weaknesses,
          ...t.tasks,
        ]
          .join(" ")
          .toLowerCase();
        const match = haystack.includes(q);
        if (!match) return false;
      }
      if (task && !t.tasks.includes(task as Task)) return false;
      if (minQuality && t.quality < minQuality) return false;
      if (minSpeed && t.speed < minSpeed) return false;
      if (minEase && t.easeOfUse < minEase) return false;
      if (category && t.category !== category) return false;
      if (pricing && t.pricing !== pricing) return false;
      if (privacy && t.privacyLevel !== privacy) return false;
      if (freeTier && !t.hasFreeTier) return false;
      if (euCompliant && !t.euCompliant) return false;
      if (beginnerFriendly && !t.beginnerFriendly) return false;
      return true;
    });

    const q = search.toLowerCase().trim();

    const overallRelevance = (t: (typeof tools)[number]) =>
      t.allTaskScore ?? t.quality * 0.45 + t.easeOfUse * 0.35 + t.speed * 0.2;

    /** Rank-based relevance: lower rank number = better. Falls back to score. */
    const rankRelevance = (t: (typeof tools)[number]) => {
      const catRank = category ? (t.categoryRanks?.[category as Category] ?? 999) : null;
      const overallRnk = t.overallRank ?? 999;
      return catRank !== null ? catRank : overallRnk;
    };

    return base.sort((a, b) => {
      if (sortBy === "quality") return b.quality - a.quality || b.easeOfUse - a.easeOfUse;
      if (sortBy === "speed") return b.speed - a.speed || b.quality - a.quality;
      if (sortBy === "ease") return b.easeOfUse - a.easeOfUse || b.quality - a.quality;
      if (sortBy === "name-asc") return a.name.localeCompare(b.name);
      if (sortBy === "name-desc") return b.name.localeCompare(a.name);

      if (q) {
        const score = (text: string) => (text.includes(q) ? 1 : 0);
        const textRank = (t: (typeof tools)[number]) =>
          score(t.name.toLowerCase()) * 8 +
          score(t.description.toLowerCase()) * 4 +
          t.tags.filter((x) => x.toLowerCase().includes(q)).length * 2;
        const byText = textRank(b) - textRank(a);
        if (byText !== 0) return byText;
        const byRank = rankRelevance(a) - rankRelevance(b);
        return byRank !== 0 ? byRank : overallRelevance(b) - overallRelevance(a);
      }

      const byRank = rankRelevance(a) - rankRelevance(b);
      if (byRank !== 0) return byRank;
      return overallRelevance(b) - overallRelevance(a);
    });
  }, [
    search,
    task,
    minQuality,
    minSpeed,
    minEase,
    category,
    pricing,
    privacy,
    freeTier,
    euCompliant,
    beginnerFriendly,
    sortBy,
  ]);

  const avgQuality = useMemo(() => {
    if (filtered.length === 0) return 0;
    return filtered.reduce((acc, t) => acc + t.quality, 0) / filtered.length;
  }, [filtered]);

  const avgSpeed = useMemo(() => {
    if (filtered.length === 0) return 0;
    return filtered.reduce((acc, t) => acc + t.speed, 0) / filtered.length;
  }, [filtered]);

  const avgEase = useMemo(() => {
    if (filtered.length === 0) return 0;
    return filtered.reduce((acc, t) => acc + t.easeOfUse, 0) / filtered.length;
  }, [filtered]);

  const categoryCount = useMemo(() => {
    return filtered.reduce<Record<string, number>>((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + 1;
      return acc;
    }, {});
  }, [filtered]);

  const activeFilters =
    (task ? 1 : 0) +
    (minQuality ? 1 : 0) +
    (minSpeed ? 1 : 0) +
    (minEase ? 1 : 0) +
    (category ? 1 : 0) +
    (pricing ? 1 : 0) +
    (privacy ? 1 : 0) +
    (freeTier ? 1 : 0) +
    (euCompliant ? 1 : 0) +
    (beginnerFriendly ? 1 : 0);

  const clearFilters = () => {
    setTask("");
    setMinQuality(0);
    setMinSpeed(0);
    setMinEase(0);
    setCategory("");
    setPricing("");
    setPrivacy("");
    setFreeTier(false);
    setEuCompliant(false);
    setBeginnerFriendly(false);
    setSortBy("relevance");
  };

  useEffect(() => {
    let active = true;
    const loadRadar = async () => {
      try {
        setRadarLoading(true);
        const res = await fetch("/api/ai-radar", { cache: "no-store" });
        if (!res.ok) return;
        const json = await res.json();
        if (active) setRadarItems(Array.isArray(json?.items) ? json.items : []);
      } finally {
        if (active) setRadarLoading(false);
      }
    };
    loadRadar();
    const timer = setInterval(loadRadar, 1000 * 60 * 10);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">AI Library</h1>
        <p className="mt-2 text-zinc-400">
          Detailed catalog of {tools.length} AI tools across {categories.length} categories
        </p>
      </div>

      {/* Search + Filter Toggle */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            placeholder="Search tool name, tags, tasks, strengths, pricing..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-zinc-800 bg-zinc-900 pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-colors"
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300"
            >
              <X size={16} />
            </button>
          )}
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={cn(
            "inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition-colors",
            showFilters || activeFilters > 0
              ? "border-indigo-500/50 bg-indigo-500/10 text-indigo-400"
              : "border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-white"
          )}
        >
          <SlidersHorizontal size={16} />
          Filters
          {activeFilters > 0 && (
            <span className="ml-1 flex h-5 w-5 items-center justify-center rounded-full bg-indigo-500 text-xs text-white">
              {activeFilters}
            </span>
          )}
        </button>
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <div className="mb-6 rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5 animate-slide-down">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-medium text-zinc-300">Filters & Sorting</span>
            {activeFilters > 0 && (
              <button onClick={clearFilters} className="text-xs text-indigo-400 hover:text-indigo-300">
                Clear all
              </button>
            )}
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs text-zinc-500 mb-1.5">Sort</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
              >
                <option value="relevance">Relevance</option>
                <option value="quality">Top quality</option>
                <option value="speed">Fastest</option>
                <option value="ease">Easiest</option>
                <option value="name-asc">Name (A-Z)</option>
                <option value="name-desc">Name (Z-A)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs text-zinc-500 mb-1.5">Primary Task</label>
              <select
                value={task}
                onChange={(e) => setTask(e.target.value)}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
              >
                <option value="">Any task</option>
                {taskOptions.map((t) => (
                  <option key={t} value={t}>{t[0].toUpperCase() + t.slice(1)}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs text-zinc-500 mb-1.5">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
              >
                <option value="">All Categories</option>
                {categories.map((c) => (
                  <option key={c} value={c}>{categoryLabel(c)}</option>
                ))}
              </select>
            </div>

            {/* Pricing */}
            <div>
              <label className="block text-xs text-zinc-500 mb-1.5">Pricing</label>
              <select
                value={pricing}
                onChange={(e) => setPricing(e.target.value)}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
              >
                <option value="">All Pricing</option>
                {pricingOptions.map((p) => (
                  <option key={p} value={p}>{pricingLabel(p)}</option>
                ))}
              </select>
            </div>

            {/* Privacy */}
            <div>
              <label className="block text-xs text-zinc-500 mb-1.5">Privacy</label>
              <select
                value={privacy}
                onChange={(e) => setPrivacy(e.target.value)}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
              >
                <option value="">Any Privacy</option>
                {privacyOptions.map((p) => (
                  <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)} Privacy</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs text-zinc-500 mb-1.5">Min Quality</label>
              <select
                value={minQuality}
                onChange={(e) => setMinQuality(Number(e.target.value))}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
              >
                <option value={0}>Any</option>
                {[5, 6, 7, 8, 9].map((n) => (
                  <option key={n} value={n}>{n}+</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs text-zinc-500 mb-1.5">Min Speed</label>
              <select
                value={minSpeed}
                onChange={(e) => setMinSpeed(Number(e.target.value))}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
              >
                <option value={0}>Any</option>
                {[5, 6, 7, 8, 9].map((n) => (
                  <option key={n} value={n}>{n}+</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs text-zinc-500 mb-1.5">Min Ease</label>
              <select
                value={minEase}
                onChange={(e) => setMinEase(Number(e.target.value))}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
              >
                <option value={0}>Any</option>
                {[5, 6, 7, 8, 9].map((n) => (
                  <option key={n} value={n}>{n}+</option>
                ))}
              </select>
            </div>
          </div>

          {/* Toggle filters */}
          <div className="flex flex-wrap gap-3 mt-4">
            {[
              { label: "Free Tier", checked: freeTier, onChange: setFreeTier },
              { label: "EU Compliant", checked: euCompliant, onChange: setEuCompliant },
              { label: "Beginner Friendly", checked: beginnerFriendly, onChange: setBeginnerFriendly },
            ].map((f) => (
              <button
                key={f.label}
                onClick={() => f.onChange(!f.checked)}
                className={cn(
                  "rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors",
                  f.checked
                    ? "border-indigo-500/50 bg-indigo-500/15 text-indigo-400"
                    : "border-zinc-700 bg-zinc-800 text-zinc-400 hover:text-white"
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 mb-5">
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-3">
          <div className="text-xs text-zinc-500">Found</div>
          <div className="text-lg font-semibold text-white">{filtered.length}</div>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-3">
          <div className="text-xs text-zinc-500">Avg quality</div>
          <div className="text-lg font-semibold text-white">{avgQuality.toFixed(1)}/{RATING_MAX}</div>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-3">
          <div className="text-xs text-zinc-500">Avg speed</div>
          <div className="text-lg font-semibold text-white">{avgSpeed.toFixed(1)}/{RATING_MAX}</div>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-3">
          <div className="text-xs text-zinc-500">Avg ease</div>
          <div className="text-lg font-semibold text-white">{avgEase.toFixed(1)}/{RATING_MAX}</div>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-3">
          <div className="text-xs text-zinc-500">Top category</div>
          <div className="text-sm font-semibold text-white truncate">
            {Object.keys(categoryCount).length > 0
              ? categoryLabel(
                  Object.entries(categoryCount).sort((a, b) => b[1] - a[1])[0][0]
                )
              : "-"}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between mb-4">
        <div className="text-sm text-zinc-500">
          {filtered.length} tool{filtered.length !== 1 ? "s" : ""} found
        </div>
        <div className="inline-flex rounded-lg border border-zinc-800 bg-zinc-900 p-1">
          <button
            onClick={() => setViewMode("grid")}
            className={cn(
              "inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs transition-colors",
              viewMode === "grid" ? "bg-indigo-500/20 text-indigo-400" : "text-zinc-400 hover:text-white"
            )}
          >
            <LayoutGrid size={14} /> Grid
          </button>
          <button
            onClick={() => setViewMode("list")}
            className={cn(
              "inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs transition-colors",
              viewMode === "list" ? "bg-indigo-500/20 text-indigo-400" : "text-zinc-400 hover:text-white"
            )}
          >
            <List size={14} /> List
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-zinc-500 text-lg">No tools match your filters.</p>
          <button onClick={clearFilters} className="mt-3 text-sm text-indigo-400 hover:text-indigo-300">
            Clear filters
          </button>
        </div>
      ) : viewMode === "grid" ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((tool) => (
            <ToolCard
              key={tool.id}
              tool={tool}
              isFavorite={isFavorite(tool.id)}
              onToggleFavorite={toggle}
              activeCategory={category as Category | ""}
            />
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((tool) => (
            <div key={tool.id} className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <Link href={`/library/${tool.slug}`} className="text-white font-semibold hover:text-indigo-400 transition-colors">
                    {tool.name}
                  </Link>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    {categoryLabel(tool.category)} - {pricingLabel(tool.pricing)}
                  </p>
                  <p className="text-sm text-zinc-400 mt-2">{tool.description}</p>
                  <div className="mt-2 text-xs text-zinc-500">
                    All-task: <span className="text-zinc-300">{(tool.allTaskScore || 0).toFixed(1)}/{RATING_MAX}</span>
                    {category
                      ? ` | ${categoryLabel(category)} fit: ${(tool.categoryScores?.[category as Category] || 0).toFixed(1)}/${RATING_MAX}`
                      : ""}
                  </div>
                </div>
                <button
                  onClick={() => toggle(tool.id)}
                  className="shrink-0 text-xs rounded-lg border border-zinc-700 bg-zinc-800 px-2.5 py-1.5 text-zinc-300 hover:text-white"
                >
                  {isFavorite(tool.id) ? "Unfavorite" : "Favorite"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <section className="mt-12 rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-lg font-semibold text-white">Live AI Radar (beta)</h2>
            <p className="text-xs text-zinc-500">
              Nem a te szuroid alapjan mukodik. Publikus trend adatbol valos idoben frissul, es potencial pontszamot ad.
            </p>
          </div>
          {radarLoading ? <span className="text-xs text-zinc-500">Frissites...</span> : null}
        </div>
        {radarItems.length === 0 ? (
          <p className="text-sm text-zinc-500">Nincs elerheto radar adat.</p>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {radarItems.map((item) => (
              <a
                key={item.id}
                href={item.url}
                target="_blank"
                rel="noreferrer"
                className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-3 hover:border-indigo-500/40 transition-colors"
              >
                <div className="text-sm font-medium text-white">{item.name}</div>
                <div className="text-xs text-zinc-500 mt-0.5">{item.provider}</div>
                <div className="mt-2 text-xs text-zinc-400">{item.reason}</div>
                <div className="mt-2 text-xs">
                  Potential score: <span className="text-indigo-400 font-semibold">{item.score}/100</span>
                </div>
              </a>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
