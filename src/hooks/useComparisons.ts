"use client";

import { useLocalStorage } from "./useLocalStorage";
import { Comparison } from "@/lib/types";

export function useComparisons() {
  const [comparisons, setComparisons] = useLocalStorage<Comparison[]>("aihub_comparisons", []);

  const save = (toolIds: string[]) => {
    const newComp: Comparison = {
      id: Math.random().toString(36).substring(2, 9),
      toolIds,
      date: new Date().toISOString(),
    };
    setComparisons((prev) => [newComp, ...prev].slice(0, 20));
    return newComp;
  };

  const remove = (id: string) => {
    setComparisons((prev) => prev.filter((c) => c.id !== id));
  };

  return { comparisons, save, remove };
}
