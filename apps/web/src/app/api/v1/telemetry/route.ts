import { NextRequest, NextResponse } from "next/server";
import { checkRateLimitAsync, clientKeyFromRequest } from "@/lib/rate-limit";
import { createServerSupabase } from "@/lib/supabase/server";

const ALLOWED_EVENTS = new Set([
  "page_view",
  "signup_started",
  "onboarding_done",
  "match_clicked",
  "swap_proposed",
  "swap_completed",
  "room_joined",
  "gig_viewed",
  "escrow_created",
  "theme_toggled",
  "language_changed",
]);

export async function POST(req: NextRequest) {
  const rl = await checkRateLimitAsync(clientKeyFromRequest(req, "telemetry"), 60, 60);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many events." }, { status: 429 });
  }

  try {
    const body = (await req.json()) as {
      event?: string;
      route?: string;
      props?: Record<string, unknown>;
      sessionAnonId?: string;
    };
    const eventName = String(body?.event ?? "");
    if (!ALLOWED_EVENTS.has(eventName)) {
      return NextResponse.json({ error: "Unsupported event name." }, { status: 400 });
    }

    const supabase = await createServerSupabase();
    if (!supabase) return NextResponse.json({ ok: true, stored: false });

    const { data: userData } = await supabase.auth.getUser();
    const { error } = await supabase.from("telemetry_events").insert({
      event_name: eventName,
      route: String(body.route ?? "/").slice(0, 120),
      props: body.props && typeof body.props === "object" ? body.props : {},
      session_anon_id: body.sessionAnonId ? String(body.sessionAnonId).slice(0, 64) : null,
      user_id: userData.user?.id ?? null,
    });

    if (error) {
      return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
    }
    return NextResponse.json({ ok: true, stored: true });
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }
}
