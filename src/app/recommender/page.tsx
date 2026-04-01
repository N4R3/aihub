"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  PenLine, Code2, Search, Palette, Presentation, Cog, Megaphone, GraduationCap,
  DollarSign, Trophy, Smile, Shield, Zap, ArrowRight, RotateCcw, Sparkles, Loader2,
} from "lucide-react";
import { tools, RATING_MAX } from "@/lib/data";
import { Task, Preference, AITool } from "@/lib/types";
import { cn, categoryLabel, pricingLabel } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";
import { ToolLogo } from "@/components/ui/ToolLogo";
import { RatingBar } from "@/components/ui/RatingBar";
import { useLanguage } from "@/hooks/useLanguage";

const taskOptions: { id: Task; label: string; icon: React.ElementType }[] = [
  { id: "writing", label: "Writing", icon: PenLine },
  { id: "coding", label: "Coding", icon: Code2 },
  { id: "research", label: "Research", icon: Search },
  { id: "design", label: "Design", icon: Palette },
  { id: "presentations", label: "Presentations", icon: Presentation },
  { id: "automation", label: "Automation", icon: Cog },
  { id: "marketing", label: "Marketing", icon: Megaphone },
  { id: "studying", label: "Studying", icon: GraduationCap },
];

const prefOptions: { id: Preference; label: string; icon: React.ElementType }[] = [
  { id: "cheapest", label: "Cheapest", icon: DollarSign },
  { id: "best-quality", label: "Best Quality", icon: Trophy },
  { id: "easiest", label: "Easiest to Use", icon: Smile },
  { id: "privacy-focused", label: "Privacy Focused", icon: Shield },
  { id: "fastest", label: "Fastest", icon: Zap },
];

function scoreAndExplain(tool: AITool, task: Task, prefs: Preference[]): { score: number; explanation: string } {
  let score = 0;
  const reasons: string[] = [];

  if (tool.tasks.includes(task)) {
    score += 30;
  }

  score += tool.quality * 2;
  score += tool.easeOfUse * 1;
  score += tool.speed * 1;

  for (const pref of prefs) {
    switch (pref) {
      case "cheapest":
        if (tool.pricing === "free") { score += 20; reasons.push("Completely free"); }
        else if (tool.hasFreeTier) { score += 10; reasons.push("Has a free tier"); }
        break;
      case "best-quality":
        score += tool.quality * 2.5;
        if (tool.quality >= 8) reasons.push("Top-tier quality ratings");
        break;
      case "easiest":
        score += tool.easeOfUse * 2.5;
        if (tool.beginnerFriendly) { score += 10; reasons.push("Beginner-friendly"); }
        break;
      case "privacy-focused":
        if (tool.privacyLevel === "high") { score += 20; reasons.push("High privacy standards"); }
        if (tool.euCompliant) { score += 10; reasons.push("EU compliant"); }
        break;
      case "fastest":
        score += tool.speed * 2.5;
        if (tool.speed >= 8) reasons.push("Fast response times");
        break;
    }
  }

  // Tier bonus — S tier tools get a significant boost
  const tierBonus: Record<string, number> = { S: 25, A: 15, B: 8, C: 0 };
  score += tierBonus[tool.tier ?? "C"] ?? 0;
  if (tool.tier === "S") reasons.push("S-tier tool");
  else if (tool.tier === "A") reasons.push("A-tier tool");

  if (reasons.length === 0) {
    if (tool.quality >= 8) reasons.push("Highly rated for quality");
    if (tool.hasFreeTier) reasons.push("Offers a free tier");
    if (tool.beginnerFriendly) reasons.push("Easy to get started");
  }

  const explanation = `${tool.name} is a strong pick for ${task}. ${reasons.slice(0, 2).join(". ")}. ${tool.pricingDetails}`;
  return { score, explanation };
}

export default function RecommenderPage() {
  const { lang, t } = useLanguage();
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [selectedPrefs, setSelectedPrefs] = useState<Preference[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [exactGoal, setExactGoal] = useState("");
  const [aiAnalysis, setAiAnalysis] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");

  const togglePref = (p: Preference) => {
    setSelectedPrefs((prev) =>
      prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]
    );
  };

  const goalTokens = useMemo(
    () =>
      exactGoal
        .toLowerCase()
        .split(/[^a-z0-9]+/i)
        .filter((x) => x.length > 2),
    [exactGoal]
  );

  const results = useMemo(() => {
    if (!selectedTask) return [];
    const scored = tools
      .filter((t) => t.tasks.includes(selectedTask))
      .map((tool) => {
        const base = scoreAndExplain(tool, selectedTask, selectedPrefs);
        const goalBoost = goalTokens.reduce((acc, token) => {
          if (tool.description.toLowerCase().includes(token)) return acc + 2;
          if (tool.tags.some((tag) => tag.toLowerCase().includes(token))) return acc + 1.5;
          if (tool.useCases.some((uc) => uc.toLowerCase().includes(token))) return acc + 1.5;
          return acc;
        }, 0);
        return { tool, score: base.score + goalBoost, explanation: base.explanation };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);
    return scored;
  }, [selectedTask, selectedPrefs, goalTokens]);

  const copyPromptForExternalAI = useMemo(() => {
    if (!selectedTask || !showResults) return "";
    const taskLabel = taskOptions.find((x) => x.id === selectedTask)?.label ?? selectedTask;
    const prefLine =
      selectedPrefs.length > 0
        ? selectedPrefs
            .map((pid) => prefOptions.find((x) => x.id === pid)?.label ?? pid)
            .join(", ")
        : lang === "hu"
          ? "nincs"
          : "none";
    const topLines = results
      .map(
        (r, i) =>
          `${i + 1}. ${r.tool.name} — ${r.tool.description} (${pricingLabel(r.tool.pricing)})`
      )
      .join("\n");
    if (lang === "hu") {
      return `Segits kivalasztani egy AI eszkozt az alabbi kontextus alapjan.

Feladat tipus (kategoria): ${taskLabel}
Preferenciak: ${prefLine}

Pontos cel / amit csinalni akarok:
${exactGoal.trim() || "(nem adtam meg reszleteket)"}

Az AIHub katalogus szerint ezek a top jeloltek ehhez a feladathoz (elore beirt adatok alapjan):
${topLines}

Kerlek: roviden mondd meg melyiket probaljam eloszor es miert, es mire figyeljek. Ne az AIHub helyett dontsd el, hanem segits ertelmezni a valasztast.`;
    }
    return `Help me pick an AI tool from this context.

Task type: ${taskLabel}
Preferences: ${prefLine}

My exact goal:
${exactGoal.trim() || "(no details provided)"}

According to the AIHub catalog, these are the top candidates for this task (from pre-seeded data only):
${topLines}

Please briefly say which to try first and why, and what to watch for.`;
  }, [selectedTask, selectedPrefs, exactGoal, results, showResults, lang]);

  const fetchAiAnalysis = async () => {
    if (!selectedTask || results.length === 0) return;
    setAiLoading(true);
    setAiError("");
    setAiAnalysis("");
    try {
      const res = await fetch("/api/groq", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "recommend",
          payload: {
            task: selectedTask,
            prefs: selectedPrefs,
            goal: exactGoal,
            candidates: results.map((r) => ({
              name: r.tool.name,
              description: r.tool.description,
              pricing: r.tool.pricing,
              quality: r.tool.quality,
              speed: r.tool.speed,
              ease: r.tool.easeOfUse,
              tier: r.tool.tier ?? "C",
            })),
          },
        }),
      });
      const data = (await res.json()) as { result?: string; error?: string };
      if (data.error) throw new Error(data.error);
      setAiAnalysis(data.result ?? "");
    } catch (e) {
      setAiError(e instanceof Error ? e.message : "Hiba történt");
    } finally {
      setAiLoading(false);
    }
  };

  const reset = () => {
    setSelectedTask(null);
    setSelectedPrefs([]);
    setShowResults(false);
    setExactGoal("");
    setAiAnalysis("");
    setAiError("");
  };

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">{t("Feladat alapu AI ajanlo", "Task Recommender")}</h1>
        <p className="mt-2 text-zinc-400">
          {t("Valaszd ki a feladatot, ird le pontosan a celod, es ajanlunk AI-t.", "Pick a task, describe your exact goal, and we recommend AI tools.")}
        </p>
      </div>

      {!showResults ? (
        <div className="space-y-10">
          {/* Step 1: Task */}
          <div>
            <h2 className="text-lg font-semibold text-white mb-4">
              <span className="text-indigo-400 mr-2">1.</span> What do you want to do?
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {taskOptions.map((taskOpt) => (
                <button
                  key={taskOpt.id}
                  onClick={() => setSelectedTask(taskOpt.id)}
                  className={cn(
                    "flex flex-col items-center gap-2.5 rounded-xl border p-5 transition-all",
                    selectedTask === taskOpt.id
                      ? "border-indigo-500/50 bg-indigo-500/10 text-indigo-400"
                      : "border-zinc-800 bg-zinc-900/50 text-zinc-400 hover:border-zinc-700 hover:text-white"
                  )}
                >
                  <taskOpt.icon size={24} />
                  <span className="text-sm font-medium">{taskOpt.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Step 2: Preferences */}
          {selectedTask && (
            <div>
              <h2 className="text-lg font-semibold text-white mb-4">
                <span className="text-indigo-400 mr-2">2.</span> {t("Pontosan mit szeretnel csinalni?", "What exactly do you want to do?")}
              </h2>
              <textarea
                value={exactGoal}
                onChange={(e) => setExactGoal(e.target.value)}
                rows={3}
                placeholder={t("Pl.: Automatizalni szeretnem a support ticket triage folyamatot...", "E.g. I want to automate support ticket triage...")}
                className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:border-indigo-500 focus:outline-none"
              />
            </div>
          )}

          {selectedTask && (
            <div>
              <h2 className="text-lg font-semibold text-white mb-4">
                <span className="text-indigo-400 mr-2">3.</span> {t("Preferenciak", "Any preferences?")} <span className="text-zinc-500 text-sm font-normal">(optional)</span>
              </h2>
              <div className="flex flex-wrap gap-3">
                {prefOptions.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => togglePref(p.id)}
                    className={cn(
                      "inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition-all",
                      selectedPrefs.includes(p.id)
                        ? "border-indigo-500/50 bg-indigo-500/10 text-indigo-400"
                        : "border-zinc-800 bg-zinc-900/50 text-zinc-400 hover:border-zinc-700 hover:text-white"
                    )}
                  >
                    <p.icon size={16} />
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Submit */}
          {selectedTask && (
            <button
              onClick={() => setShowResults(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 hover:brightness-110 transition-all"
            >
              {t("Ajanlas kerese", "Get Recommendations")} <ArrowRight size={16} />
            </button>
          )}
        </div>
      ) : (
        <div>
          {/* Results header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="text-sm text-zinc-500">
                {t("Talalatok erre:", "Showing results for")} <span className="text-indigo-400 font-medium">{selectedTask}</span>
                {selectedPrefs.length > 0 && (
                  <> {t("preferenciakkal:", "with preferences:")} <span className="text-indigo-400 font-medium">{selectedPrefs.join(", ")}</span></>
                )}
              </p>
            </div>
            <button
              onClick={reset}
              className="inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-white transition-colors"
            >
              <RotateCcw size={16} /> {t("Ujrakezdes", "Start Over")}
            </button>
          </div>

          <div className="mb-5 rounded-xl border border-zinc-800 bg-zinc-900/60 p-4">
            <p className="text-xs text-zinc-500 mb-2">
              {t(
                "Masold be a ChatGPT-be (vagy mas AI chatbe): egy prompt, ami a te szovegedbol es opcioidbol indul.",
                "Copy into ChatGPT (or another AI chat): a prompt built from your text and options."
              )}
            </p>
            <textarea
              readOnly
              value={copyPromptForExternalAI}
              rows={12}
              className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-xs text-zinc-300 font-mono"
            />
            <button
              type="button"
              onClick={() => {
                void navigator.clipboard.writeText(copyPromptForExternalAI);
              }}
              className="mt-2 text-xs rounded-lg border border-indigo-500/40 bg-indigo-500/10 px-3 py-1.5 text-indigo-300 hover:bg-indigo-500/20"
            >
              {t("Prompt masolasa", "Copy prompt")}
            </button>
          </div>

          {/* Results */}
          <div className="space-y-4">
            {results.map(({ tool, explanation }, i) => (
              <div
                key={tool.id}
                className={cn(
                  "rounded-2xl border p-6 transition-all",
                  i === 0
                    ? "border-indigo-500/40 bg-indigo-500/5"
                    : "border-zinc-800 bg-zinc-900/50"
                )}
              >
                <div className="flex items-start gap-4">
                  <div className="relative">
                    <ToolLogo name={tool.name} color={tool.logoColor} size={48} />
                    {i === 0 && (
                      <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-indigo-500 flex items-center justify-center">
                        <Trophy size={10} className="text-white" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-1">
                      <h3 className="text-lg font-semibold text-white">{tool.name}</h3>
                      <span className="text-xs text-zinc-500">#{i + 1} match</span>
                    </div>
                    <p className="text-sm text-zinc-400 mb-3">{explanation}</p>
                    <div className="flex flex-wrap gap-2 mb-3">
                      <Badge variant={tool.hasFreeTier ? "success" : "warning"}>
                        {pricingLabel(tool.pricing)}
                      </Badge>
                      <Badge>{categoryLabel(tool.category)}</Badge>
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      <RatingBar value={tool.quality} max={RATING_MAX} label="Quality" size="sm" />
                      <RatingBar value={tool.speed} max={RATING_MAX} label="Speed" size="sm" />
                      <RatingBar value={tool.easeOfUse} max={RATING_MAX} label="Ease" size="sm" />
                    </div>
                  </div>
                  <Link
                    href={`/library/${tool.slug}`}
                    className="shrink-0 inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-xs font-medium text-zinc-300 hover:text-white hover:bg-zinc-700 transition-colors"
                  >
                    Details <ArrowRight size={12} />
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {results.length === 0 && (
            <div className="text-center py-16">
              <p className="text-zinc-500">{t("Nincs megfelelo tool, probalj mas preferenciat.", "No tools match your criteria. Try different preferences.")}</p>
            </div>
          )}

          {/* AI Analysis */}
          {results.length > 0 && (
            <div className="mt-6 rounded-2xl border border-violet-500/30 bg-violet-500/5 p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Sparkles size={16} className="text-violet-400" />
                  <span className="text-sm font-semibold text-violet-300">
                    {t("AI elemzes (Groq)", "AI Analysis (Groq)")}
                  </span>
                </div>
                <button
                  onClick={() => void fetchAiAnalysis()}
                  disabled={aiLoading}
                  className="inline-flex items-center gap-2 rounded-lg border border-violet-500/40 bg-violet-500/10 px-4 py-2 text-xs font-medium text-violet-300 hover:bg-violet-500/20 disabled:opacity-50 transition-all"
                >
                  {aiLoading ? (
                    <><Loader2 size={13} className="animate-spin" /> {t("Elemzes...", "Analysing...")}</>
                  ) : (
                    <><Sparkles size={13} /> {t("AI elemzest kerek", "Ask AI to analyse")}</>
                  )}
                </button>
              </div>
              {aiError && (
                <p className="text-xs text-red-400">{aiError}</p>
              )}
              {aiAnalysis && (
                <p className="text-sm text-zinc-300 leading-relaxed whitespace-pre-wrap">{aiAnalysis}</p>
              )}
              {!aiAnalysis && !aiLoading && !aiError && (
                <p className="text-xs text-zinc-600">
                  {t("Kattints a gombra es az AI az oldalon levo adatok alapjan osszefoglal.", "Click the button and the AI will summarise based on the catalog data.")}
                </p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
