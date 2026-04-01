"use client";

import { useState, useMemo } from "react";
import { Plus, X, Save, ArrowRightLeft, Sparkles, Loader2 } from "lucide-react";
import { tools, getToolsByIds, RATING_MAX } from "@/lib/data";
import { AITool } from "@/lib/types";
import { cn, categoryLabel, pricingLabel, privacyLabel } from "@/lib/utils";
import { ToolLogo } from "@/components/ui/ToolLogo";
import { Badge } from "@/components/ui/Badge";
import { RatingBar } from "@/components/ui/RatingBar";
import { useComparisons } from "@/hooks/useComparisons";
import { useLanguage } from "@/hooks/useLanguage";

const MAX_TOOLS = 4;

export default function ComparePage() {
  const { save } = useComparisons();
  const { t } = useLanguage();
  const [selectedIds, setSelectedIds] = useState<string[]>(() => {
    if (typeof window === "undefined") return [];
    const initial = new URLSearchParams(window.location.search).get("tools");
    return initial ? initial.split(",").filter(Boolean).slice(0, MAX_TOOLS) : [];
  });
  const [showPicker, setShowPicker] = useState(false);
  const [search, setSearch] = useState("");
  const [saved, setSaved] = useState(false);
  const [userTask, setUserTask] = useState("");
  const [aiAnalysis, setAiAnalysis] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");

  const selectedTools = useMemo(() => getToolsByIds(selectedIds), [selectedIds]);
  const baseline = selectedTools[0];

  const addTool = (id: string) => {
    if (selectedIds.length < MAX_TOOLS && !selectedIds.includes(id)) {
      setSelectedIds([...selectedIds, id]);
    }
    setShowPicker(false);
    setSearch("");
  };

  const removeTool = (id: string) => {
    setSelectedIds(selectedIds.filter((i) => i !== id));
  };

  const handleSave = () => {
    if (selectedIds.length >= 2) {
      save(selectedIds);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }
  };

  const fetchAiComparison = async () => {
    if (selectedTools.length < 2) return;
    setAiLoading(true);
    setAiError("");
    setAiAnalysis("");
    try {
      const res = await fetch("/api/groq", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "compare",
          payload: {
            tools: selectedTools.map((t) => ({
              name: t.name,
              description: t.description,
              pricing: t.pricing,
              quality: t.quality,
              speed: t.speed,
              ease: t.easeOfUse,
              privacyLevel: t.privacyLevel,
              hasFreeTier: t.hasFreeTier,
              euCompliant: t.euCompliant,
              beginnerFriendly: t.beginnerFriendly,
              strengths: t.strengths,
              weaknesses: t.weaknesses,
              tasks: t.tasks,
            })),
            userTask,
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

  const filteredTools = useMemo(() => {
    const q = search.toLowerCase();
    return tools.filter(
      (t) =>
        !selectedIds.includes(t.id) &&
        (t.name.toLowerCase().includes(q) || t.category.includes(q))
    );
  }, [search, selectedIds]);

  const taskOverlap = (tool: AITool) => {
    if (!baseline) return { overlap: 0, similar: true };
    const common = baseline.tasks.filter((x) => tool.tasks.includes(x)).length;
    return { overlap: common, similar: common > 0 };
  };

  const categoryMatch = (tool: AITool) => {
    if (!baseline) return true;
    return baseline.category === tool.category;
  };

  const dimensions: { label: string; render: (t: AITool) => React.ReactNode }[] = [
    { label: "Category", render: (t) => categoryLabel(t.category) },
    { label: "Pricing", render: (t) => <Badge variant={t.hasFreeTier ? "success" : "warning"}>{pricingLabel(t.pricing)}</Badge> },
    { label: "Free Tier", render: (t) => t.hasFreeTier ? <span className="text-emerald-400">Yes</span> : <span className="text-zinc-500">No</span> },
    { label: "Privacy", render: (t) => <Badge variant={t.privacyLevel === "high" ? "success" : t.privacyLevel === "medium" ? "primary" : "danger"}>{privacyLabel(t.privacyLevel)}</Badge> },
    { label: "EU Compliant", render: (t) => t.euCompliant ? <span className="text-emerald-400">Yes</span> : <span className="text-zinc-500">No</span> },
    { label: "Beginner Friendly", render: (t) => t.beginnerFriendly ? <span className="text-emerald-400">Yes</span> : <span className="text-zinc-500">No</span> },
    { label: "Quality", render: (t) => <RatingBar value={t.quality} max={RATING_MAX} size="sm" /> },
    { label: "Speed", render: (t) => <RatingBar value={t.speed} max={RATING_MAX} size="sm" /> },
    { label: "Ease of Use", render: (t) => <RatingBar value={t.easeOfUse} max={RATING_MAX} size="sm" /> },
    {
      label: t("Mire valo (task fit)", "Task fit"),
      render: (tool) => (
        <div className="flex flex-wrap gap-1">
          {tool.tasks.slice(0, 4).map((taskName) => (
            <span
              key={taskName}
              className={cn(
                "rounded px-1.5 py-0.5 text-[10px]",
                baseline && baseline.tasks.includes(taskName)
                  ? "bg-emerald-500/20 text-emerald-300"
                  : "bg-zinc-700/60 text-zinc-300"
              )}
            >
              {taskName}
            </span>
          ))}
        </div>
      ),
    },
    {
      label: "Use Cases",
      render: (t) => (
        <div className="flex flex-wrap gap-1">
          {t.useCases.slice(0, 3).map((uc) => (
            <Badge key={uc} variant="primary">{uc}</Badge>
          ))}
        </div>
      ),
    },
    {
      label: "Strengths",
      render: (t) => (
        <ul className="space-y-1 text-xs text-zinc-300">
          {t.strengths.slice(0, 3).map((s) => (
            <li key={s}>+ {s}</li>
          ))}
        </ul>
      ),
    },
    {
      label: "Weaknesses",
      render: (t) => (
        <ul className="space-y-1 text-xs text-zinc-400">
          {t.weaknesses.slice(0, 3).map((w) => (
            <li key={w}>- {w}</li>
          ))}
        </ul>
      ),
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white">{t("AI-k osszehasonlitasa", "Compare AI Tools")}</h1>
          <p className="mt-2 text-zinc-400">{t("Valassz 2-4 eszkozt oldalkozti osszeveteshez", "Select 2–4 tools for side-by-side comparison")}</p>
        </div>
        {selectedIds.length >= 2 && (
          <button
            onClick={handleSave}
            className={cn(
              "inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-medium transition-all",
              saved
                ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/50"
                : "bg-indigo-500/15 text-indigo-400 border border-indigo-500/50 hover:bg-indigo-500/25"
            )}
          >
            <Save size={16} />
            {saved ? t("Mentve!", "Saved!") : t("Osszehasonlitas mentese", "Save Comparison")}
          </button>
        )}
      </div>

      {/* Tool Selector */}
      <div className="flex flex-wrap gap-3 mb-8">
        {selectedTools.map((t) => (
          <div
            key={t.id}
            className="flex items-center gap-2.5 rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-2.5"
          >
            <ToolLogo name={t.name} color={t.logoColor} size={28} />
            <span className="text-sm font-medium text-white">{t.name}</span>
            <button onClick={() => removeTool(t.id)} className="text-zinc-500 hover:text-red-400 transition-colors">
              <X size={16} />
            </button>
          </div>
        ))}

        {selectedIds.length < MAX_TOOLS && (
          <div className="relative">
            <button
              onClick={() => setShowPicker(!showPicker)}
              className="flex items-center gap-2 rounded-xl border border-dashed border-zinc-700 bg-zinc-900/50 px-4 py-2.5 text-sm text-zinc-400 hover:border-indigo-500/50 hover:text-indigo-400 transition-colors"
            >
              <Plus size={16} />
              {t("AI hozzaadasa", "Add Tool")}
            </button>

            {showPicker && (
              <div className="absolute top-full left-0 mt-2 w-72 rounded-xl border border-zinc-700 bg-zinc-900 shadow-2xl z-50">
                <div className="p-3 border-b border-zinc-800">
                  <input
                    type="text"
                    placeholder={t("AI keresese...", "Search tools...")}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full rounded-lg bg-zinc-800 border border-zinc-700 px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-indigo-500 focus:outline-none"
                    autoFocus
                  />
                </div>
                <div className="max-h-60 overflow-y-auto p-2">
                  {filteredTools.map((toolItem) => (
                    <button
                      key={toolItem.id}
                      onClick={() => addTool(toolItem.id)}
                      className="flex items-center gap-2.5 w-full rounded-lg px-3 py-2 text-left hover:bg-zinc-800 transition-colors"
                    >
                      <ToolLogo name={toolItem.name} color={toolItem.logoColor} size={24} />
                      <div>
                        <div className="text-sm font-medium text-white">{toolItem.name}</div>
                        <div className="text-xs text-zinc-500">{categoryLabel(toolItem.category)}</div>
                        {baseline && (
                          <div className="mt-1 flex gap-1.5">
                            <span
                              className={cn(
                                "rounded px-1.5 py-0.5 text-[10px]",
                                taskOverlap(toolItem).similar ? "bg-emerald-500/20 text-emerald-300" : "bg-rose-500/20 text-rose-300"
                              )}
                            >
                              {taskOverlap(toolItem).similar
                                ? t("Hasonlo feladatok", "Similar tasks")
                                : t("Eltero feladatok", "Different tasks")}
                            </span>
                            <span
                              className={cn(
                                "rounded px-1.5 py-0.5 text-[10px]",
                                categoryMatch(toolItem) ? "bg-indigo-500/20 text-indigo-300" : "bg-zinc-700/60 text-zinc-300"
                              )}
                            >
                              {categoryMatch(toolItem) ? t("Azonos kategoria", "Same category") : t("Mas kategoria", "Different category")}
                            </span>
                          </div>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Comparison Table */}
      {selectedTools.length < 2 ? (
        <div className="text-center py-20 rounded-2xl border border-dashed border-zinc-800">
          <ArrowRightLeft size={48} className="text-zinc-700 mx-auto mb-4" />
          <p className="text-zinc-500 text-lg">{t("Legalabb 2 AI kell az osszehasonlitashoz", "Select at least 2 tools to compare")}</p>
          <p className="text-zinc-600 text-sm mt-2">{t("Felul az AI hozzaadasa gombbal kezdd", "Click \"Add Tool\" above to get started")}</p>
        </div>
      ) : (
        <>
          <div className="rounded-2xl border border-zinc-800 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-zinc-800 bg-zinc-900/80">
                    <th className="text-left px-5 py-4 text-sm font-medium text-zinc-500 min-w-[140px]">
                      {t("Dimenzio", "Dimension")}
                    </th>
                    {selectedTools.map((t) => (
                      <th key={t.id} className="px-5 py-4 min-w-[200px]">
                        <div className="flex items-center gap-2.5">
                          <ToolLogo name={t.name} color={t.logoColor} size={28} />
                          <span className="text-sm font-semibold text-white">{t.name}</span>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {dimensions.map((dim, i) => (
                    <tr
                      key={dim.label}
                      className={cn(
                        "border-b border-zinc-800/60",
                        i % 2 === 0 ? "bg-zinc-950/50" : "bg-zinc-900/30"
                      )}
                    >
                      <td className="px-5 py-4 text-sm font-medium text-zinc-400">{dim.label}</td>
                      {selectedTools.map((t) => (
                        <td key={t.id} className="px-5 py-4 text-sm text-zinc-300">
                          {dim.render(t)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* AI Analysis section */}
          <div className="mt-6 rounded-2xl border border-violet-500/30 bg-violet-500/5 p-5">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles size={16} className="text-violet-400" />
              <span className="text-sm font-semibold text-violet-300">
                {t("AI osszehasonlitas (Groq)", "AI Comparison (Groq)")}
              </span>
            </div>

            <div className="mb-4">
              <label className="block text-xs font-medium text-zinc-400 mb-2">
                {t("Konkret feladat / hasznalati eset (opcionalis)", "Specific task / use case (optional)")}
              </label>
              <div className="flex gap-3">
                <textarea
                  value={userTask}
                  onChange={(e) => setUserTask(e.target.value)}
                  rows={2}
                  placeholder={t(
                    "Pl.: automatizalt email kampanyokat szeretnek irni 500 fs cegeknek...",
                    "E.g. I want to write automated email campaigns for 500-person companies..."
                  )}
                  className="flex-1 rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-violet-500 focus:outline-none resize-none"
                />
                <button
                  onClick={() => void fetchAiComparison()}
                  disabled={aiLoading}
                  className="shrink-0 inline-flex items-center gap-2 self-start rounded-xl border border-violet-500/40 bg-violet-500/10 px-4 py-2.5 text-sm font-medium text-violet-300 hover:bg-violet-500/20 disabled:opacity-50 transition-all"
                >
                  {aiLoading ? (
                    <><Loader2 size={14} className="animate-spin" /> {t("Elemzes...", "Analysing...")}</>
                  ) : (
                    <><Sparkles size={14} /> {t("AI elemzes", "AI Analysis")}</>
                  )}
                </button>
              </div>
            </div>

            {aiError && <p className="text-xs text-red-400 mb-2">{aiError}</p>}

            {aiAnalysis && (
              <div className="rounded-xl border border-violet-500/20 bg-zinc-900/60 p-4">
                <p className="text-sm text-zinc-300 leading-relaxed whitespace-pre-wrap">{aiAnalysis}</p>
              </div>
            )}

            {!aiAnalysis && !aiLoading && !aiError && (
              <p className="text-xs text-zinc-600">
                {t(
                  "Ird le konkret feladatodat (opcionalis), majd kattints az AI elemzes gombra.",
                  "Describe your specific task (optional), then click AI Analysis."
                )}
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
}
