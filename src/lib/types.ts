export type Category =
  | "chatbot"
  | "writing"
  | "coding"
  | "image"
  | "video"
  | "audio"
  | "research"
  | "productivity"
  | "design"
  | "data"
  | "marketing"
  | "education";

export type Task =
  | "writing"
  | "coding"
  | "research"
  | "design"
  | "presentations"
  | "automation"
  | "marketing"
  | "studying";

export type Preference =
  | "cheapest"
  | "best-quality"
  | "easiest"
  | "privacy-focused"
  | "fastest";

export type Pricing = "free" | "freemium" | "paid" | "enterprise";

export type PrivacyLevel = "high" | "medium" | "low";

export interface ModelVariant {
  name: string;
  description: string;
  bestFor: string;
  quality: number; // 1-5
  speed: number; // 1-5
  costEfficiency: number; // 1-5 (higher = better value)
  usagePriceExample: string; // PAYG style guidance
}

/** /10 pontos benchmark (aik); részmezők hiányában a merge logika tölti ki. */
export type BenchmarkScores10 = {
  quality?: number;
  ease?: number;
  speed?: number;
  alltask?: number;
  /** „Best of” kategória csúcspontja /10 */
  bestOf?: number;
};

export interface AITool {
  id: string;
  name: string;
  slug: string;
  description: string;
  longDescription: string;
  category: Category;
  pricing: Pricing;
  pricingDetails: string;
  hasFreeTier: boolean;
  privacyLevel: PrivacyLevel;
  euCompliant: boolean;
  beginnerFriendly: boolean;
  website: string;
  logoColor: string;
  useCases: string[];
  strengths: string[];
  weaknesses: string[];
  /** 1–10 skála (tizedes jegyek); a régi 1–5 adatokat az enrich 2×-re konvertálja. */
  speed: number;
  quality: number;
  easeOfUse: number;
  tasks: Task[];
  tags: string[];
  tier?: "S" | "A" | "B" | "C";
  overallRank?: number;
  categoryRanks?: Partial<Record<Category, number>>;
  allTaskScore?: number;
  categoryScores?: Partial<Record<Category, number>>;
  usageBilling?: string;
  modelVariants?: ModelVariant[];
  scores10?: BenchmarkScores10;
  /** Rövid „Best of: …” szöveg a benchmarkból */
  benchmarkBestOf?: string;
}

export interface Comparison {
  id: string;
  toolIds: string[];
  date: string;
}
