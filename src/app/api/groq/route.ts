export const dynamic = "force-dynamic";

const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const MODEL = "llama-3.3-70b-versatile";

async function callGroq(systemPrompt: string, userMessage: string): Promise<string> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) throw new Error("GROQ_API_KEY is not set");

  const res = await fetch(GROQ_API_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: MODEL,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userMessage },
      ],
      max_tokens: 1024,
      temperature: 0.7,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Groq API error ${res.status}: ${err}`);
  }

  const data = (await res.json()) as {
    choices: { message: { content: string } }[];
  };
  return data.choices[0]?.message?.content?.trim() ?? "";
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      action: "recommend" | "prompt-build" | "compare";
      payload: Record<string, unknown>;
    };

    if (body.action === "recommend") {
      const { task, prefs, goal, candidates } = body.payload as {
        task: string;
        prefs: string[];
        goal: string;
        candidates: { name: string; description: string; pricing: string; quality: number; speed: number; ease: number; tier: string }[];
      };

      const system = `You are an AI tool advisor. The user is looking for the best AI tool for their specific task.
You have access to structured data about AI tools from the AIHub catalog.
Be concise, practical, and honest. Always respond in the same language as the user's goal text (Hungarian if goal is Hungarian, English otherwise).
Format your response as: short recommendation (2-3 sentences), then a brief note on each top candidate.`;

      const user = `Task type: ${task}
Preferences: ${prefs.length ? prefs.join(", ") : "none"}
User's exact goal: "${goal || "not specified"}"

Top candidates from our catalog:
${candidates.map((c, i) => `${i + 1}. ${c.name} — ${c.description} | Pricing: ${c.pricing} | Quality: ${c.quality}/10 | Speed: ${c.speed}/10 | Ease: ${c.ease}/10 | Tier: ${c.tier}`).join("\n")}

Based on the user's goal and the tool data above, which tool should they try first and why? Keep it under 150 words.`;

      const result = await callGroq(system, user);
      return Response.json({ result });
    }

    if (body.action === "prompt-build") {
      const { goal, targetAI, model, tone, format, skill, length, complexity, context, customInstruction, template } = body.payload as {
        goal: string;
        targetAI: string;
        model: string;
        tone: string;
        format: string;
        skill: string;
        length: string;
        complexity: string;
        context: string;
        customInstruction: string;
        template: { name: string; body: string } | null;
      };

      const system = `You are an expert prompt engineer. Your ONLY job is to write a single, ready-to-use prompt.
Do NOT answer the task yourself. Do NOT add preamble. Output ONLY the final prompt text.
The prompt should be optimized for the specified target AI tool.`;

      const user = `Write a prompt for the following settings:
- Goal: ${goal}
- Target AI: ${targetAI || "general AI assistant"}
- Model preference: ${model || "default"}
- Template style: ${template ? `${template.name}: ${template.body}` : "none"}
- Complexity: ${complexity}
- Tone: ${tone || "neutral"}
- Output format: ${format || "paragraph"}
- Audience skill level: ${skill || "intermediate"}
- Length target: ${length}
- Extra context: ${context || "none"}
- Custom constraints: ${customInstruction || "none"}

Output ONLY the final prompt text, nothing else.`;

      const result = await callGroq(system, user);
      return Response.json({ result });
    }

    if (body.action === "compare") {
      const { tools, userTask } = body.payload as {
        tools: { name: string; description: string; pricing: string; quality: number; speed: number; ease: number; privacyLevel: string; hasFreeTier: boolean; euCompliant: boolean; beginnerFriendly: boolean; strengths: string[]; weaknesses: string[]; tasks: string[] }[];
        userTask: string;
      };

      const system = `You are an AI tool comparison expert. Analyze the given tools objectively based on their data.
Always respond in the same language as the user's task description (Hungarian if task is Hungarian, English otherwise).
Be concise and structured. Give actionable advice.`;

      const toolSummaries = tools.map((t, i) =>
        `${i + 1}. **${t.name}**
   - Description: ${t.description}
   - Pricing: ${t.pricing} | Free tier: ${t.hasFreeTier ? "yes" : "no"}
   - Quality: ${t.quality}/10 | Speed: ${t.speed}/10 | Ease: ${t.ease}/10
   - Privacy: ${t.privacyLevel} | EU Compliant: ${t.euCompliant ? "yes" : "no"} | Beginner friendly: ${t.beginnerFriendly ? "yes" : "no"}
   - Best at: ${t.tasks.join(", ")}
   - Strengths: ${t.strengths.slice(0, 3).join("; ")}
   - Weaknesses: ${t.weaknesses.slice(0, 3).join("; ")}`
      ).join("\n\n");

      const user = `Compare these AI tools:

${toolSummaries}

${userTask ? `User's specific task: "${userTask}"` : "No specific task provided — give a general comparison."}

Provide:
1. A brief overall verdict (2-3 sentences)
2. For each tool: one key strength and one key weakness in this context (1 sentence each)
3. Final recommendation: which tool to use and when

Keep the total response under 250 words.`;

      const result = await callGroq(system, user);
      return Response.json({ result });
    }

    return Response.json({ error: "Unknown action" }, { status: 400 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return Response.json({ error: message }, { status: 500 });
  }
}
