import { NextResponse } from "next/server";
import { missionCreateSchema } from "@kinora/validation";
import { createServerSupabase } from "@/lib/supabase/server";
import { checkRateLimit, getClientKey } from "@/lib/rate-limit";

export async function GET(request: Request) {
  const rl = checkRateLimit(getClientKey(request, "missions-get"), 90, 60_000);
  if (!rl.ok) return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });

  const supabase = await createServerSupabase();
  if (!supabase) return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });

  const { data, error } = await supabase
    .from("missions")
    .select("id, title, problem_statement, expected_outcome, required_skills, max_members, credit_pool, status, deadline, created_at")
    .eq("visibility", "PUBLIC")
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ missions: data ?? [] });
}

export async function POST(request: Request) {
  const rl = checkRateLimit(getClientKey(request, "missions-post"), 20, 60_000);
  if (!rl.ok) return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });

  const supabase = await createServerSupabase();
  if (!supabase) return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });

  const { data: authData } = await supabase.auth.getUser();
  if (!authData.user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });

  const raw = await request.json().catch(() => null);
  const parsed = missionCreateSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid payload" }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("missions")
    .insert({
      creator_id: authData.user.id,
      title: parsed.data.title,
      problem_statement: parsed.data.problemStatement,
      expected_outcome: parsed.data.outcome,
      required_skills: parsed.data.requiredSkills,
      max_members: parsed.data.maxMembers,
      deadline: parsed.data.deadline,
      visibility: parsed.data.visibility,
      status: "OPEN",
    })
    .select("id, title, status, created_at")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ mission: data }, { status: 201 });
}
