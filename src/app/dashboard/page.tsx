"use client";

import Link from "next/link";
import { Heart, ArrowRightLeft, Trash2, Clock, ArrowRight } from "lucide-react";
import { tools, getToolsByIds } from "@/lib/data";
import { categoryLabel } from "@/lib/utils";
import { ToolLogo } from "@/components/ui/ToolLogo";
import { useFavorites } from "@/hooks/useFavorites";
import { useComparisons } from "@/hooks/useComparisons";

export default function DashboardPage() {
  const { favorites, toggle } = useFavorites();
  const { comparisons, remove } = useComparisons();

  const favoriteTools = tools.filter((t) => favorites.includes(t.id));

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">Dashboard</h1>
        <p className="mt-2 text-zinc-400">Your favorites and recent comparisons</p>
      </div>

      {/* Favorites */}
      <section className="mb-12">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-semibold text-white flex items-center gap-2">
            <Heart size={20} className="text-red-500" />
            Favorites
            {favoriteTools.length > 0 && (
              <span className="text-sm text-zinc-500 font-normal">({favoriteTools.length})</span>
            )}
          </h2>
          {favoriteTools.length > 0 && (
            <Link
              href="/library"
              className="text-sm text-indigo-400 hover:text-indigo-300 transition-colors inline-flex items-center gap-1"
            >
              Browse more <ArrowRight size={14} />
            </Link>
          )}
        </div>

        {favoriteTools.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-zinc-800 p-10 text-center">
            <Heart size={36} className="text-zinc-700 mx-auto mb-3" />
            <p className="text-zinc-500">No favorites yet</p>
            <p className="text-sm text-zinc-600 mt-1">
              Browse the{" "}
              <Link href="/library" className="text-indigo-400 hover:text-indigo-300">
                AI Library
              </Link>{" "}
              and heart tools you like
            </p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 gap-4">
            {favoriteTools.map((tool) => (
              <div
                key={tool.id}
                className="flex items-center gap-4 rounded-xl border border-zinc-800 bg-zinc-900/50 p-4 hover:border-zinc-700 transition-colors"
              >
                <ToolLogo name={tool.name} color={tool.logoColor} size={40} />
                <div className="flex-1 min-w-0">
                  <Link href={`/library/${tool.slug}`}>
                    <h3 className="font-medium text-white hover:text-indigo-400 transition-colors truncate">
                      {tool.name}
                    </h3>
                  </Link>
                  <p className="text-xs text-zinc-500">{categoryLabel(tool.category)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Link
                    href={`/compare?tools=${tool.id}`}
                    className="p-2 rounded-lg text-zinc-500 hover:text-indigo-400 hover:bg-zinc-800 transition-colors"
                    title="Compare"
                  >
                    <ArrowRightLeft size={16} />
                  </Link>
                  <button
                    onClick={() => toggle(tool.id)}
                    className="p-2 rounded-lg text-red-500 hover:bg-zinc-800 transition-colors"
                    title="Remove"
                  >
                    <Heart size={16} className="fill-red-500" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Recent Comparisons */}
      <section>
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-semibold text-white flex items-center gap-2">
            <Clock size={20} className="text-indigo-400" />
            Recent Comparisons
            {comparisons.length > 0 && (
              <span className="text-sm text-zinc-500 font-normal">({comparisons.length})</span>
            )}
          </h2>
        </div>

        {comparisons.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-zinc-800 p-10 text-center">
            <ArrowRightLeft size={36} className="text-zinc-700 mx-auto mb-3" />
            <p className="text-zinc-500">No comparisons yet</p>
            <p className="text-sm text-zinc-600 mt-1">
              Head to{" "}
              <Link href="/compare" className="text-indigo-400 hover:text-indigo-300">
                Compare
              </Link>{" "}
              and save a comparison
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {comparisons.map((comp) => {
              const compTools = getToolsByIds(comp.toolIds);
              return (
                <div
                  key={comp.id}
                  className="flex items-center gap-4 rounded-xl border border-zinc-800 bg-zinc-900/50 p-4 hover:border-zinc-700 transition-colors"
                >
                  <div className="flex -space-x-2">
                    {compTools.map((t) => (
                      <ToolLogo key={t.id} name={t.name} color={t.logoColor} size={32} />
                    ))}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate">
                      {compTools.map((t) => t.name).join(" vs ")}
                    </p>
                    <p className="text-xs text-zinc-500">
                      {new Date(comp.date).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/compare?tools=${comp.toolIds.join(",")}`}
                      className="p-2 rounded-lg text-zinc-500 hover:text-indigo-400 hover:bg-zinc-800 transition-colors"
                      title="View"
                    >
                      <ArrowRight size={16} />
                    </Link>
                    <button
                      onClick={() => remove(comp.id)}
                      className="p-2 rounded-lg text-zinc-500 hover:text-red-400 hover:bg-zinc-800 transition-colors"
                      title="Delete"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
