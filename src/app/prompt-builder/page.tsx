"use client";

import { useState, useMemo } from "react";
import { Copy, Check, RotateCcw, MessageSquareText, Sparkles, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { tools } from "@/lib/data";
import { useLanguage } from "@/hooks/useLanguage";
import { useLocalStorage } from "@/hooks/useLocalStorage";

const toneOptions = [
  "Professional", "Casual", "Academic", "Friendly", "Persuasive",
  "Formal", "Humorous", "Technical", "Empathetic", "Authoritative",
];

const outputFormats = [
  "Paragraph", "Bullet points", "Numbered list", "Table",
  "Step-by-step guide", "Q&A format", "Outline", "Code block",
];

const skillLevels = ["Beginner", "Intermediate", "Advanced", "Expert"];
const complexities = ["Low", "Medium", "High", "Very High"];
const lengths = ["Short", "Medium", "Long", "Very Long"];
const creditModes = ["Low spend", "Balanced", "High quality budget"];

type PromptTemplate = {
  id: string;
  name: string;
  body: string;
};

const defaultTemplates: PromptTemplate[] = [
  {
    id: "gen-structured",
    name: "Structured general",
    body: "You are an expert assistant. Solve the task step-by-step, keep assumptions explicit, and end with a concise action checklist.",
  },
  {
    id: "coding-review",
    name: "Coding review",
    body: "Act as a senior software engineer. Provide a practical solution, call out risks, edge cases, and a compact test plan.",
  },
  {
    id: "research-brief",
    name: "Research brief",
    body: "Create a focused brief with key findings, confidence level, and sources/validation notes where possible.",
  },
];

function buildMetaPromptForChatGPT(
  lang: "hu" | "en",
  userGoal: string,
  aiName: string,
  aiModel: string,
  template: PromptTemplate | undefined,
  complexity: string,
  creditUsage: string,
  tone: string,
  format: string,
  skill: string,
  length: string,
  context: string,
  customInstruction: string
): string {
  const skillDesc: Record<string, string> = {
    Beginner: lang === "hu"
      ? "Feltetelezd, hogy nincs elozetes tudas. Egyszeru nyelv, minden fogalom magyarazata."
      : "Assume no prior knowledge. Simple language, explain all concepts.",
    Intermediate: lang === "hu"
      ? "Van nemi ismeret; haladobb dolgokat magyarazd, az alapokat ne ismeteld."
      : "Some familiarity; explain advanced ideas, skip basics.",
    Advanced: lang === "hu"
      ? "Eros tudas; nuanszok, edge case-ek, szakmai reszletek."
      : "Strong knowledge; nuance, edge cases, expert detail.",
    Expert: lang === "hu"
      ? "Mely szakertelem; tomor, szakteruleti szokasos terminologia, uj insightok."
      : "Deep expertise; concise, domain terms, novel insights.",
  };

  const inputsBlock = [
    `- ${lang === "hu" ? "Cel / feladat" : "Goal / task"}: ${userGoal}`,
    `- ${lang === "hu" ? "Cel AI / eszkoz" : "Target AI / tool"}: ${aiName}`,
    aiModel ? `- ${lang === "hu" ? "Modell preferencia" : "Model preference"}: ${aiModel}` : null,
    template
      ? `- ${lang === "hu" ? "Sablon neve es torzse" : "Template name and body"}:\n  ${template.name}\n  ${template.body}`
      : null,
    `- ${lang === "hu" ? "Komplexitas" : "Complexity"}: ${complexity}`,
    `- ${lang === "hu" ? "Kredit / koltség cel" : "Credit / cost target"}: ${creditUsage}`,
    tone ? `- ${lang === "hu" ? "Hangnem" : "Tone"}: ${tone}` : null,
    format ? `- ${lang === "hu" ? "Kimeneti formatum" : "Output format"}: ${format}` : null,
    skill ? `- ${lang === "hu" ? "Kozonseg / szint" : "Audience / skill level"}: ${skill}${skillDesc[skill] ? ` (${skillDesc[skill]})` : ""}` : null,
    `- ${lang === "hu" ? "Hossz cel" : "Length target"}: ${length}`,
    context.trim() ? `- ${lang === "hu" ? "Extra kontextus" : "Extra context"}: ${context.trim()}` : null,
    customInstruction.trim()
      ? `- ${lang === "hu" ? "Egyedi megkotések" : "Custom constraints"}: ${customInstruction.trim()}`
      : null,
  ]
    .filter(Boolean)
    .join("\n");

  if (lang === "hu") {
    return `Te vagy a ChatGPT. A feladatod: egyetlen, kesz promptot IRNI, amit en majd beillesztek egy masik AI eszkozbe (lent: melyik).

Ne valaszolj a feladatra magadtol. Ne magyarazd a folyamatot. Csak a vegso prompt szoveget add vissza.

Hasznald fel az osszes alabbi bemenetet (mind kotelezo, ha ki van toltve — ne hagyd ki):

${inputsBlock}

A vegso promptra vonatkozo kovetelmények:
- Tartsd meg a celomat es a szandekomat.
- Epits a sablon stilusara, ha van sablon.
- Legyen konkret, strukturalt, jol hasznalhato a cel AI-ban.
- Kimenet: CSAK a prompt szovege, eloszoveg nelkul.`;
  }

  return `You are ChatGPT. Your task is to WRITE one finished prompt that I will paste into another AI tool (see target below).

Do NOT answer my task yourself. Do NOT add preamble. Output ONLY the final prompt text.

Use ALL of the following inputs (include every filled field — do not omit):

${inputsBlock}

Requirements for the prompt you write:
- Preserve my goal and intent.
- Follow the template style when a template is provided.
- Be specific, structured, and ready to use in the target AI.
- Output: ONLY the prompt text, nothing else before or after.`;
}

export default function PromptBuilderPage() {
  const { lang, t } = useLanguage();
  const [goal, setGoal] = useState("");
  const [selectedAI, setSelectedAI] = useState("");
  const [selectedModel, setSelectedModel] = useState("");
  const [complexity, setComplexity] = useState("Medium");
  const [creditUsage, setCreditUsage] = useState("Balanced");
  const [tone, setTone] = useState("");
  const [format, setFormat] = useState("");
  const [skill, setSkill] = useState("");
  const [length, setLength] = useState("Medium");
  const [context, setContext] = useState("");
  const [customInstruction, setCustomInstruction] = useState("");
  const [selectedTemplateId, setSelectedTemplateId] = useState(defaultTemplates[0].id);
  const [newTemplateName, setNewTemplateName] = useState("");
  const [newTemplateBody, setNewTemplateBody] = useState("");
  const [templates, setTemplates] = useLocalStorage<PromptTemplate[]>("aihub_prompt_templates", defaultTemplates);
  const [copied, setCopied] = useState(false);
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");
  const [aiCopied, setAiCopied] = useState(false);

  const selectedTool = useMemo(() => tools.find((x) => x.id === selectedAI), [selectedAI]);
  const selectedTemplate = useMemo(
    () => templates.find((x) => x.id === selectedTemplateId),
    [templates, selectedTemplateId]
  );

  const metaPrompt = useMemo(
    () =>
      goal
        ? buildMetaPromptForChatGPT(
            lang === "hu" ? "hu" : "en",
            goal,
            selectedTool?.name || (lang === "hu" ? "Nincs kivalasztva" : "Not selected"),
            selectedModel,
            selectedTemplate,
            complexity,
            creditUsage,
            tone,
            format,
            skill,
            length,
            context,
            customInstruction
          )
        : "",
    [goal, selectedTool, selectedModel, selectedTemplate, complexity, creditUsage, tone, format, skill, length, context, customInstruction, lang]
  );

  const handleCopy = async () => {
    if (!metaPrompt) return;
    await navigator.clipboard.writeText(metaPrompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const generateWithAI = async () => {
    if (!goal) return;
    setAiLoading(true);
    setAiError("");
    setAiPrompt("");
    try {
      const res = await fetch("/api/groq", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "prompt-build",
          payload: {
            goal,
            targetAI: selectedTool?.name ?? "",
            model: selectedModel,
            tone,
            format,
            skill,
            length,
            complexity,
            context,
            customInstruction,
            template: selectedTemplate ?? null,
          },
        }),
      });
      const data = (await res.json()) as { result?: string; error?: string };
      if (data.error) throw new Error(data.error);
      setAiPrompt(data.result ?? "");
    } catch (e) {
      setAiError(e instanceof Error ? e.message : "Hiba történt");
    } finally {
      setAiLoading(false);
    }
  };

  const handleAiCopy = async () => {
    if (!aiPrompt) return;
    await navigator.clipboard.writeText(aiPrompt);
    setAiCopied(true);
    setTimeout(() => setAiCopied(false), 2000);
  };

  const reset = () => {
    setGoal("");
    setSelectedAI("");
    setSelectedModel("");
    setComplexity("Medium");
    setCreditUsage("Balanced");
    setTone("");
    setFormat("");
    setSkill("");
    setLength("Medium");
    setContext("");
    setCustomInstruction("");
    setSelectedTemplateId(templates[0]?.id || "");
  };

  const addTemplate = () => {
    if (!newTemplateName.trim() || !newTemplateBody.trim()) return;
    const item = {
      id: `custom-${Date.now()}`,
      name: newTemplateName.trim(),
      body: newTemplateBody.trim(),
    };
    setTemplates((prev) => [item, ...prev]);
    setSelectedTemplateId(item.id);
    setNewTemplateName("");
    setNewTemplateBody("");
  };

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">{t("Prompt Epito", "Prompt Builder")}</h1>
        <p className="mt-2 text-zinc-400">
          {t(
            "A jobb oldalon egy ChatGPT-nek szolo meta-prompt jelenik meg: minden beallitas benne van; a ChatGPT ebbol irja meg a vegso promptot.",
            "The preview is a meta-prompt for ChatGPT: it lists all your settings; ChatGPT turns it into the final prompt."
          )}
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Builder */}
        <div className="space-y-6">
          {/* Goal first */}
          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-3">
              <span className="text-indigo-400 mr-1">1.</span> {t("Mit szeretnel pontosan csinalni?", "What exactly do you want to do?")}
            </label>
            <textarea
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              rows={3}
              placeholder={t("Pl.: irj egy launch tervet egy uj SaaS feature-hoz...", "E.g. write a launch plan for a new SaaS feature...")}
              className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-2">
                <span className="text-indigo-400 mr-1">2.</span> {t("Melyik AI-ra epitsen?", "Which AI should we target?")}
              </label>
              <select
                value={selectedAI}
                onChange={(e) => {
                  setSelectedAI(e.target.value);
                  setSelectedModel("");
                }}
                className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
              >
                <option value="">{t("Valassz AI-t", "Select AI")}</option>
                {tools.map((tool) => (
                  <option key={tool.id} value={tool.id}>
                    {tool.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-2">
                <span className="text-indigo-400 mr-1">3.</span> {t("Melyik modell?", "Model")}
              </label>
              <select
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
                className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
              >
                <option value="">{t("Altalanos/default", "General/default")}</option>
                {(selectedTool?.modelVariants || []).map((m) => (
                  <option key={m.name} value={m.name}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm text-zinc-300 mb-2">{t("Komplexitas", "Complexity")}</label>
              <select value={complexity} onChange={(e) => setComplexity(e.target.value)} className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2.5 text-sm text-white">
                {complexities.map((x) => <option key={x} value={x}>{x}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm text-zinc-300 mb-2">{t("Kredit hasznalat", "Credit usage")}</label>
              <select value={creditUsage} onChange={(e) => setCreditUsage(e.target.value)} className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2.5 text-sm text-white">
                {creditModes.map((x) => <option key={x} value={x}>{x}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm text-zinc-300 mb-2">{t("Hosszusag", "Length")}</label>
              <select value={length} onChange={(e) => setLength(e.target.value)} className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2.5 text-sm text-white">
                {lengths.map((x) => <option key={x} value={x}>{x}</option>)}
              </select>
            </div>
          </div>

          {/* Tone */}
          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-3">
              <span className="text-indigo-400 mr-1">4.</span> Tone
            </label>
            <div className="flex flex-wrap gap-2">
              {toneOptions.map((toneOpt) => (
                <button
                  key={toneOpt}
                  type="button"
                  onClick={() => setTone(tone === toneOpt ? "" : toneOpt)}
                  className={cn(
                    "rounded-lg border px-3 py-1.5 text-sm transition-colors",
                    tone === toneOpt
                      ? "border-indigo-500/50 bg-indigo-500/15 text-indigo-400"
                      : "border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-white hover:border-zinc-700"
                  )}
                >
                  {toneOpt}
                </button>
              ))}
            </div>
          </div>

          {/* Output Format */}
          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-3">
              <span className="text-indigo-400 mr-1">5.</span> Output Format
            </label>
            <div className="flex flex-wrap gap-2">
              {outputFormats.map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFormat(format === f ? "" : f)}
                  className={cn(
                    "rounded-lg border px-3 py-1.5 text-sm transition-colors",
                    format === f
                      ? "border-indigo-500/50 bg-indigo-500/15 text-indigo-400"
                      : "border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-white hover:border-zinc-700"
                  )}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {/* Skill Level */}
          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-3">
              <span className="text-indigo-400 mr-1">6.</span> Skill Level
            </label>
            <div className="flex flex-wrap gap-2">
              {skillLevels.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSkill(skill === s ? "" : s)}
                  className={cn(
                    "rounded-lg border px-3 py-1.5 text-sm transition-colors",
                    skill === s
                      ? "border-indigo-500/50 bg-indigo-500/15 text-indigo-400"
                      : "border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-white hover:border-zinc-700"
                  )}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Extra Context */}
          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-3">
              <span className="text-indigo-400 mr-1">7.</span> Extra Context <span className="text-zinc-500 font-normal">(optional)</span>
            </label>
            <textarea
              value={context}
              onChange={(e) => setContext(e.target.value)}
              placeholder="Add any specific details, constraints, or examples..."
              rows={3}
              className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-2">
              <span className="text-indigo-400 mr-1">8.</span> {t("Egyedi keresek", "Custom requests")}
            </label>
            <textarea
              value={customInstruction}
              onChange={(e) => setCustomInstruction(e.target.value)}
              rows={2}
              placeholder={t("Barmi extra, amit figyelembe vegyen...", "Any extra constraints...")}
              className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:border-indigo-500 focus:outline-none resize-none"
            />
          </div>

          <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
            <label className="block text-sm font-medium text-zinc-300 mb-2">
              <span className="text-indigo-400 mr-1">9.</span> {t("Template valasztas + sajat template", "Template selection + custom template")}
            </label>
            <select
              value={selectedTemplateId}
              onChange={(e) => setSelectedTemplateId(e.target.value)}
              className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white mb-3"
            >
              {templates.map((tpl) => (
                <option key={tpl.id} value={tpl.id}>
                  {tpl.name}
                </option>
              ))}
            </select>
            <div className="grid sm:grid-cols-2 gap-2 mb-2">
              <input
                value={newTemplateName}
                onChange={(e) => setNewTemplateName(e.target.value)}
                placeholder={t("Uj template neve", "New template name")}
                className="rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white"
              />
              <button type="button" onClick={addTemplate} className="rounded-lg border border-indigo-500/40 bg-indigo-500/10 text-indigo-300 text-sm">
                {t("Template hozzaadasa", "Add template")}
              </button>
            </div>
            <textarea
              value={newTemplateBody}
              onChange={(e) => setNewTemplateBody(e.target.value)}
              rows={2}
              placeholder={t("Template torzs...", "Template body...")}
              className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white"
            />
          </div>

          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-white transition-colors"
          >
            <RotateCcw size={14} /> Reset
          </button>
        </div>

        {/* Preview */}
        <div className="lg:sticky lg:top-24 lg:self-start space-y-4">
          {/* Meta-prompt panel */}
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-zinc-800 bg-zinc-900/80">
              <div className="flex items-center gap-2">
                <MessageSquareText size={16} className="text-indigo-400" />
                <span className="text-sm font-medium text-zinc-300">
                  {t("ChatGPT meta-prompt (masolhato)", "ChatGPT meta-prompt (copy)")}
                </span>
              </div>
              <button
                type="button"
                onClick={handleCopy}
                disabled={!metaPrompt}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all",
                  copied
                    ? "bg-emerald-500/15 text-emerald-400"
                    : metaPrompt
                    ? "bg-indigo-500/15 text-indigo-400 hover:bg-indigo-500/25"
                    : "bg-zinc-800 text-zinc-600 cursor-not-allowed"
                )}
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
                {copied ? "Copied!" : "Copy"}
              </button>
            </div>
            <div className="p-5 min-h-[300px]">
              {metaPrompt ? (
                <pre className="text-sm text-zinc-300 whitespace-pre-wrap font-sans leading-relaxed">
                  {metaPrompt}
                </pre>
              ) : (
                <div className="flex items-center justify-center h-[280px]">
                  <p className="text-zinc-600 text-sm text-center">
                    {t("Eloszor ird be a celod es valassz beallitasokat.", "Start by writing your goal and selecting options.")}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* AI-generated prompt panel */}
          <div className="rounded-2xl border border-violet-500/30 bg-violet-500/5 overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-violet-500/20">
              <div className="flex items-center gap-2">
                <Sparkles size={16} className="text-violet-400" />
                <span className="text-sm font-medium text-violet-300">
                  {t("AI altal generalt prompt (Groq)", "AI-Generated Prompt (Groq)")}
                </span>
              </div>
              <div className="flex items-center gap-2">
                {aiPrompt && (
                  <button
                    type="button"
                    onClick={() => void handleAiCopy()}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all",
                      aiCopied ? "bg-emerald-500/15 text-emerald-400" : "bg-violet-500/15 text-violet-400 hover:bg-violet-500/25"
                    )}
                  >
                    {aiCopied ? <Check size={14} /> : <Copy size={14} />}
                    {aiCopied ? "Copied!" : "Copy"}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => void generateWithAI()}
                  disabled={!goal || aiLoading}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all",
                    !goal || aiLoading
                      ? "bg-zinc-800 text-zinc-600 cursor-not-allowed"
                      : "bg-violet-500/15 text-violet-400 hover:bg-violet-500/25"
                  )}
                >
                  {aiLoading ? <><Loader2 size={13} className="animate-spin" /> {t("Generaas...", "Generating...")}</> : <><Sparkles size={13} /> {t("AI generaas", "Generate with AI")}</>}
                </button>
              </div>
            </div>
            <div className="p-5 min-h-[200px]">
              {aiError && <p className="text-xs text-red-400">{aiError}</p>}
              {aiPrompt && (
                <pre className="text-sm text-zinc-300 whitespace-pre-wrap font-sans leading-relaxed">{aiPrompt}</pre>
              )}
              {!aiPrompt && !aiLoading && !aiError && (
                <div className="flex items-center justify-center h-[160px]">
                  <p className="text-zinc-600 text-xs text-center">
                    {t("Ird be a celod, majd kattints a Generate with AI gombra.", "Write your goal, then click Generate with AI.")}
                  </p>
                </div>
              )}
              {aiLoading && (
                <div className="flex items-center justify-center h-[160px]">
                  <Loader2 size={24} className="animate-spin text-violet-400" />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
