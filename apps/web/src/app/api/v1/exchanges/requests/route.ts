import { NextResponse } from "next/server";
import { exchangeRequestSchema } from "@kinora/validation";
import { createServerSupabase } from "@/lib/supabase/server";
import { checkRateLimit, getClientKey } from "@/lib/rate-limit";

export async function POST(request: Request) {
  const rl = checkRateLimit(getClientKey(request, "exchange-req"), 30, 60_000);
  if (!rl.ok) return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });

  const supabase = await createServerSupabase();
  if (!supabase) return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });

  const { data: authData } = await supabase.auth.getUser();
  if (!authData.user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });

  const raw = await request.json().catch(() => null);
  const parsed = exchangeRequestSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid payload" }, { status: 400 });
  }

  if (parsed.data.receiverId === authData.user.id) {
    return NextResponse.json({ error: "Cannot propose an exchange with yourself" }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("exchange_requests")
    .insert({
      sender_id: authData.user.id,
      receiver_id: parsed.data.receiverId,
      exchange_type: parsed.data.exchangeType,
      description: parsed.data.description,
      proposed_credits: parsed.data.exchangeType === "CREDIT" ? parsed.data.creditAmount ?? null : null,
    })
    .select("id, status, created_at")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ request: data }, { status: 201 });
}
