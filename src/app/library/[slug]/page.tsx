"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Heart, Check, X as XIcon } from "lucide-react";
import { getToolBySlug, RATING_MAX } from "@/lib/data";
import { categoryLabel, pricingLabel, privacyLabel, cn } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";
import { ToolLogo } from "@/components/ui/ToolLogo";
import { RatingBar } from "@/components/ui/RatingBar";
import { useFavorites } from "@/hooks/useFavorites";

export default function ToolDetailPage() {
  const params = useParams();
  const tool = getToolBySlug(params.slug as string);
  const { toggle, isFavorite } = useFavorites();

  if (!tool) {
    return (
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 text-center">
        <p className="text-zinc-500 text-lg">Tool not found.</p>
        <Link href="/library" className="mt-4 inline-flex items-center gap-2 text-sm text-indigo-400 hover:text-indigo-300">
          <ArrowLeft size={16} /> Back to Library
        </Link>
      </div>
    );
  }

  const fav = isFavorite(tool.id);

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-10">
      {/* Back */}
      <Link href="/library" className="inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-white mb-8 transition-colors">
        <ArrowLeft size={16} /> Back to Library
      </Link>

      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start gap-5 mb-8">
        <ToolLogo name={tool.name} color={tool.logoColor} size={64} />
        <div className="flex-1">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-white">{tool.name}</h1>
              <p className="text-zinc-400 mt-1">{categoryLabel(tool.category)}</p>
            </div>
            <button
              onClick={() => toggle(tool.id)}
              className={cn(
                "p-2.5 rounded-xl border transition-colors",
                fav
                  ? "border-red-500/50 bg-red-500/10 text-red-400"
                  : "border-zinc-700 bg-zinc-800 text-zinc-400 hover:text-white"
              )}
            >
              <Heart size={20} className={fav ? "fill-red-500" : ""} />
            </button>
          </div>
          <div className="flex flex-wrap gap-2 mt-3">
            <Badge variant={tool.hasFreeTier ? "success" : "warning"}>
              {pricingLabel(tool.pricing)}
            </Badge>
            <Badge variant={tool.privacyLevel === "high" ? "success" : tool.privacyLevel === "medium" ? "primary" : "danger"}>
              {privacyLabel(tool.privacyLevel)}
            </Badge>
            {tool.euCompliant && <Badge variant="primary">EU Compliant</Badge>}
            {tool.beginnerFriendly && <Badge>Beginner Friendly</Badge>}
          </div>
        </div>
      </div>

      {/* Description */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6 mb-6">
        <p className="text-zinc-300 leading-relaxed">{tool.longDescription}</p>
        <p className="text-sm text-zinc-500 mt-4">{tool.pricingDetails}</p>
        {tool.benchmarkBestOf ? (
          <p className="text-sm text-indigo-300/90 mt-3">
            <span className="text-zinc-500">Best of (benchmark): </span>
            {tool.benchmarkBestOf}
            {tool.scores10?.bestOf != null ? (
              <span className="text-zinc-500"> — {tool.scores10.bestOf.toFixed(1)}/10</span>
            ) : null}
          </p>
        ) : null}
        {tool.usageBilling ? (
          <p className="text-sm text-zinc-400 mt-2">
            <span className="text-indigo-400 font-medium">Usage alapú nézet:</span> {tool.usageBilling}
          </p>
        ) : null}
      </div>

      <div className="grid sm:grid-cols-2 gap-4 mb-6">
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5">
          <div className="text-sm text-zinc-500 mb-1">All-task score</div>
          <div className="text-2xl font-bold text-white">{(tool.allTaskScore || 0).toFixed(1)}/{RATING_MAX}</div>
          <p className="text-xs text-zinc-500 mt-1">Mennyire jo altalanos, mindennapi vegyes feladatokra.</p>
        </div>
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5">
          <div className="text-sm text-zinc-500 mb-1">{categoryLabel(tool.category)} category-fit</div>
          <div className="text-2xl font-bold text-white">
            {(tool.categoryScores?.[tool.category] || 0).toFixed(1)}/{RATING_MAX}
          </div>
          <p className="text-xs text-zinc-500 mt-1">Kifejezetten a fo felhasznalasi kategoriaban mennyire eros.</p>
        </div>
      </div>

      {/* Ratings */}
      <div className="grid sm:grid-cols-3 gap-4 mb-6">
        {[
          { label: "Quality", value: tool.quality },
          { label: "Speed", value: tool.speed },
          { label: "Ease of Use", value: tool.easeOfUse },
        ].map((r) => (
          <div key={r.label} className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5">
            <div className="text-sm text-zinc-500 mb-2">{r.label}</div>
            <div className="text-2xl font-bold text-white mb-2">
              {RATING_MAX >= 10 && !Number.isInteger(r.value) ? r.value.toFixed(1) : r.value}/{RATING_MAX}
            </div>
            <RatingBar value={r.value} max={RATING_MAX} size="sm" />
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6 mb-6">
        <h3 className="font-semibold text-white mb-4">Top modellek (3-5) + pontozas + usage koltseg</h3>
        <div className="space-y-3">
          {(tool.modelVariants || []).slice(0, 5).map((m) => (
            <div key={m.name} className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-sm font-semibold text-white">{m.name}</div>
                  <div className="text-xs text-zinc-400 mt-1">{m.description}</div>
                  <div className="text-xs text-zinc-500 mt-1">Best for: {m.bestFor}</div>
                </div>
                <div className="text-right text-xs text-zinc-400">
                  <div>Q: <span className="text-zinc-200">{m.quality}/5</span></div>
                  <div>S: <span className="text-zinc-200">{m.speed}/5</span></div>
                  <div>Value: <span className="text-zinc-200">{m.costEfficiency}/5</span></div>
                </div>
              </div>
              <div className="mt-2 text-xs text-indigo-300">{m.usagePriceExample}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Strengths & Weaknesses */}
      <div className="grid sm:grid-cols-2 gap-4 mb-6">
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
          <h3 className="font-semibold text-white mb-4">Strengths</h3>
          <ul className="space-y-2.5">
            {tool.strengths.map((s) => (
              <li key={s} className="flex items-start gap-2.5 text-sm text-zinc-300">
                <Check size={16} className="text-emerald-500 shrink-0 mt-0.5" />
                {s}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
          <h3 className="font-semibold text-white mb-4">Weaknesses</h3>
          <ul className="space-y-2.5">
            {tool.weaknesses.map((w) => (
              <li key={w} className="flex items-start gap-2.5 text-sm text-zinc-300">
                <XIcon size={16} className="text-red-500 shrink-0 mt-0.5" />
                {w}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Use Cases */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6 mb-6">
        <h3 className="font-semibold text-white mb-4">Use Cases</h3>
        <div className="flex flex-wrap gap-2">
          {tool.useCases.map((uc) => (
            <Badge key={uc} variant="primary">{uc}</Badge>
          ))}
        </div>
      </div>

      {/* Tags */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6 mb-6">
        <h3 className="font-semibold text-white mb-4">Tags</h3>
        <div className="flex flex-wrap gap-2">
          {tool.tags.map((tag) => (
            <Badge key={tag}>{tag}</Badge>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap gap-3">
        <Link
          href={`/compare?tools=${tool.id}`}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 hover:brightness-110 transition-all"
        >
          Compare with others
        </Link>
      </div>
    </div>
  );
}
