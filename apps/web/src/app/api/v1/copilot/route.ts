import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimitAsync, clientKeyFromRequest } from "@/lib/rate-limit";

const requestSchema = z.object({
  mode: z.enum(["roadmap", "pitch", "agenda", "tasks"]),
  topic: z.string().trim().min(2).max(240),
  partnerSkill: z.string().trim().max(120).optional(),
  durationMinutes: z.number().int().min(15).max(180).optional(),
});

function buildTemplate(data: z.infer<typeof requestSchema>): string[] {
  const skill = data.partnerSkill?.trim() || "your partner's skill";
  const mins = data.durationMinutes ?? 45;
  switch (data.mode) {
    case "roadmap":
      return [
        `Week 1 — Foundations: Define scope around "${data.topic}", collect 3 reference examples, and swap starter checklists.`,
        `Week 2 — Core Practice: Run two live ${mins}-min pairing blocks trading ${data.topic} ↔ ${skill}.`,
        `Week 3 — Mini Deliverable: Ship one real artifact (GitHub PR, Figma frame, or hardware demo) and review async.`,
        `Week 4 — Proof & Handoff: Polish final output, verify proof on KINORA, and write mutual endorsements.`,
      ];
    case "pitch":
      return [
        `Opening: "Hey! I'm diving into ${skill} and can teach ${data.topic} hands-on — would love to propose a direct 1:1 swap."`,
        `Value: "In 45 minutes I'll walk through a working example you can reuse immediately, not just slides."`,
        `Logistics: "Does Thursday or Saturday evening work? We can use the live zero-recording Session Room with whiteboard."`,
      ];
    case "agenda":
      return [
        `0–5 min: Align on goals & expected takeaway for "${data.topic}".`,
        `5–${Math.round(mins * 0.5)} min: Guided live walkthrough + screen-share pairing.`,
        `${Math.round(mins * 0.5)}–${mins - 8} min: Hands-on reversal — teach back ${skill}.`,
        `${mins - 8}–${mins} min: Recap action items, log attendance & agree on proof link.`,
      ];
    case "tasks":
      return [
        `TODO: Draft crisp acceptance criteria and architecture sketch for "${data.topic}".`,
        `IN PROGRESS: Build vertical slice demo and verify core edge cases.`,
        `REVIEW: Peer walkthrough covering performance, responsiveness, and ${skill} integration.`,
        `DONE: Publish verified proof artifact link to Proof Feed and distribute mission credits.`,
      ];
  }
}

/**
 * AI SmartMatch Copilot API route.
 * Uses Gemini API when GEMINI_API_KEY is present in server env; otherwise returns deterministic structured templates.
 */
export async function POST(req: NextRequest) {
  const rl = await checkRateLimitAsync(clientKeyFromRequest(req, "copilot"), 30, 60);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Rate limit exceeded. Try again shortly." }, { status: 429 });
  }

  try {
    const raw = await req.json();
    const parsed = requestSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid copilot request." },
        { status: 400 },
      );
    }

    const geminiKey = process.env.GEMINI_API_KEY;
    if (geminiKey) {
      const prompt = `You are KINORA's concise skill-exchange copilot. Mode: ${parsed.data.mode}. Topic: ${parsed.data.topic}. Partner skill: ${parsed.data.partnerSkill ?? "general"}. Duration: ${parsed.data.durationMinutes ?? 45} min. Return exactly 4 short plain-text bullet lines (no markdown symbols, no intro).`;
      const apiRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(geminiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
        },
      );
      if (apiRes.ok) {
        const json = (await apiRes.json()) as {
          candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        };
        const text = json.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
        const lines = text
          .split("\n")
          .map((l) => l.replace(/^[-*•\d.)\s]+/, "").trim())
          .filter(Boolean)
          .slice(0, 6);
        if (lines.length > 0) {
          return NextResponse.json({ mode: "GEMINI_LIVE", items: lines });
        }
      }
    }

    return NextResponse.json({
      mode: "TEMPLATE_FALLBACK",
      items: buildTemplate(parsed.data),
      note: "Structured copilot blueprint (add GEMINI_API_KEY in server env for live LLM generation).",
    });
  } catch {
    return NextResponse.json({ error: "Could not process copilot request." }, { status: 400 });
  }
}
