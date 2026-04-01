export function cn(...classes: (string | boolean | undefined | null)[]) {
  return classes.filter(Boolean).join(" ");
}

export function generateId() {
  return Math.random().toString(36).substring(2, 9);
}

export function categoryLabel(cat: string): string {
  const labels: Record<string, string> = {
    chatbot: "Chatbot",
    writing: "Writing",
    coding: "Coding",
    image: "Image Generation",
    video: "Video",
    audio: "Audio",
    research: "Research",
    productivity: "Productivity",
    design: "Design",
    data: "Data & Analytics",
    marketing: "Marketing",
    education: "Education",
  };
  return labels[cat] || cat;
}

export function pricingLabel(p: string): string {
  const labels: Record<string, string> = {
    free: "Free",
    freemium: "Freemium",
    paid: "Paid",
    enterprise: "Enterprise",
  };
  return labels[p] || p;
}

export function privacyLabel(p: string): string {
  const labels: Record<string, string> = {
    high: "High Privacy",
    medium: "Medium Privacy",
    low: "Low Privacy",
  };
  return labels[p] || p;
}

export function ratingLabel(n: number): string {
  if (n >= 9) return "Excellent";
  if (n >= 7) return "Great";
  if (n >= 5) return "Good";
  if (n >= 3) return "Fair";
  return "Poor";
}
