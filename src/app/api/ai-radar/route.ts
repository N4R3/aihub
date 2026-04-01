export const dynamic = "force-dynamic";

type HuggingFaceModel = {
  id: string;
  likes?: number;
  downloads?: number;
  pipeline_tag?: string;
  createdAt?: string;
};

function scoreModel(m: HuggingFaceModel): { score: number; reason: string } {
  const likes = m.likes || 0;
  const downloads = m.downloads || 0;
  const createdAt = m.createdAt ? new Date(m.createdAt) : null;
  const ageDays = createdAt
    ? Math.max(1, (Date.now() - createdAt.getTime()) / (1000 * 60 * 60 * 24))
    : 365;

  const popularity = Math.min(50, Math.log10(downloads + 10) * 10 + Math.log10(likes + 10) * 8);
  const freshness = Math.max(0, 30 - ageDays / 6);
  const momentum = Math.min(20, (likes / Math.max(1, ageDays)) * 2.2);
  const score = Math.round(Math.min(100, popularity + freshness + momentum));

  const reasons: string[] = [];
  if (freshness > 18) reasons.push("friss modell");
  if (popularity > 28) reasons.push("eros nepszeruseg");
  if (momentum > 10) reasons.push("gyors novekedes");
  if (m.pipeline_tag) reasons.push(`kategoria: ${m.pipeline_tag}`);

  return { score, reason: reasons.slice(0, 3).join(", ") || "stabil trend jel" };
}

function providerFromId(id: string) {
  const first = id.split("/")[0] || "unknown";
  return first.replace(/[-_]/g, " ");
}

export async function GET() {
  try {
    const url =
      "https://huggingface.co/api/models?sort=trendingScore&direction=-1&limit=80&full=false";
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) {
      return Response.json({ items: [] }, { status: 200 });
    }

    const data = (await res.json()) as HuggingFaceModel[];
    const items = data
      .map((m) => {
        const { score, reason } = scoreModel(m);
        return {
          id: m.id,
          name: m.id.split("/").slice(-1)[0] || m.id,
          provider: providerFromId(m.id),
          score,
          reason,
          url: `https://huggingface.co/${m.id}`,
        };
      })
      .filter((x) => x.score >= 35)
      .sort((a, b) => b.score - a.score)
      .slice(0, 18);

    return Response.json({ updatedAt: new Date().toISOString(), items });
  } catch {
    return Response.json({ items: [] }, { status: 200 });
  }
}

