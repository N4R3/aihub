"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import { AITool, Category } from "@/lib/types";
import { RATING_MAX } from "@/lib/data";
import { cn, categoryLabel, pricingLabel } from "@/lib/utils";
import { Badge } from "./ui/Badge";
import { ToolLogo } from "./ui/ToolLogo";
import { RatingBar } from "./ui/RatingBar";

export function ToolCard({
  tool,
  isFavorite,
  onToggleFavorite,
  activeCategory,
}: {
  tool: AITool;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  activeCategory?: Category | "";
}) {
  const categoryScore =
    activeCategory && activeCategory.length > 0 ? tool.categoryScores?.[activeCategory as Category] : null;

  return (
    <div className="group relative bg-zinc-900/80 border border-zinc-800 rounded-2xl p-5 hover:border-indigo-500/40 hover:bg-zinc-900 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-indigo-500/5 transition-all duration-300 animate-fade-in-up">
      <div className="flex items-start justify-between mb-3">
        <Link href={`/library/${tool.slug}`} className="flex items-center gap-3 min-w-0">
          <ToolLogo name={tool.name} color={tool.logoColor} />
          <div className="min-w-0">
            <h3 className="font-semibold text-white truncate group-hover:text-indigo-400 transition-colors">
              {tool.name}
            </h3>
            <span className="text-xs text-zinc-500">{categoryLabel(tool.category)}</span>
          </div>
        </Link>
        <button
          onClick={(e) => {
            e.preventDefault();
            onToggleFavorite(tool.id);
          }}
          className="p-1.5 rounded-lg hover:bg-zinc-800 transition-colors shrink-0"
        >
          <Heart
            size={18}
            className={cn(
              "transition-colors",
              isFavorite ? "fill-red-500 text-red-500" : "text-zinc-600 hover:text-zinc-400"
            )}
          />
        </button>
      </div>

      <Link href={`/library/${tool.slug}`}>
        <p className="text-sm text-zinc-400 line-clamp-2 mb-4">{tool.description}</p>

        <div className="flex flex-wrap gap-1.5 mb-4">
          <Badge variant={tool.hasFreeTier ? "success" : "warning"}>
            {pricingLabel(tool.pricing)}
          </Badge>
          {tool.euCompliant && <Badge variant="primary">EU</Badge>}
          {tool.beginnerFriendly && <Badge>Beginner OK</Badge>}
        </div>

        <div className="space-y-2">
          <RatingBar value={tool.quality} max={RATING_MAX} label="Quality" size="sm" />
          <RatingBar value={tool.easeOfUse} max={RATING_MAX} label="Ease" size="sm" />
          <RatingBar value={tool.speed} max={RATING_MAX} label="Speed" size="sm" />
          <RatingBar value={tool.allTaskScore || 0} max={RATING_MAX} label="All-task" size="sm" />
          {categoryScore ? (
            <RatingBar value={categoryScore} max={RATING_MAX} label={`${categoryLabel(activeCategory as string)} fit`} size="sm" />
          ) : null}
        </div>
      </Link>
    </div>
  );
}
