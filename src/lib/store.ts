"use client";

import { Comparison } from "./types";

const FAVORITES_KEY = "aihub_favorites";
const COMPARISONS_KEY = "aihub_comparisons";

export function getFavorites(): string[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(FAVORITES_KEY) || "[]");
  } catch {
    return [];
  }
}

export function setFavorites(ids: string[]) {
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(ids));
}

export function toggleFavorite(id: string): string[] {
  const favs = getFavorites();
  const idx = favs.indexOf(id);
  if (idx >= 0) favs.splice(idx, 1);
  else favs.push(id);
  setFavorites(favs);
  return favs;
}

export function getComparisons(): Comparison[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(COMPARISONS_KEY) || "[]");
  } catch {
    return [];
  }
}

export function saveComparison(toolIds: string[]) {
  const comps = getComparisons();
  const newComp: Comparison = {
    id: Math.random().toString(36).substring(2, 9),
    toolIds,
    date: new Date().toISOString(),
  };
  comps.unshift(newComp);
  if (comps.length > 20) comps.pop();
  localStorage.setItem(COMPARISONS_KEY, JSON.stringify(comps));
  return newComp;
}

export function removeComparison(id: string) {
  const comps = getComparisons().filter((c) => c.id !== id);
  localStorage.setItem(COMPARISONS_KEY, JSON.stringify(comps));
}
