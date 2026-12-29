import type { PaidProjectRecord } from "@kinora/types";
import { MOBILE_SUPABASE_CONFIG } from "./supabase";

/**
 * Lightweight zero-dependency REST/RPC helpers for Expo Android.
 * Shares exact table schemas, RPC names, and @kinora/types with apps/web.
 */
function buildHeaders(accessToken?: string): Record<string, string> {
  return {
    "Content-Type": "application/json",
    apikey: MOBILE_SUPABASE_CONFIG.anonKey,
    ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
  };
}

async function postRpc<T>(fn: string, accessToken: string, body: Record<string, unknown>): Promise<T> {
  if (!MOBILE_SUPABASE_CONFIG.isConfigured()) {
    throw new Error("Configure EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY.");
  }
  const res = await fetch(`${MOBILE_SUPABASE_CONFIG.url}/rest/v1/rpc/${fn}`, {
    method: "POST",
    headers: buildHeaders(accessToken),
    body: JSON.stringify(body),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json?.message ?? json?.error ?? `RPC ${fn} failed`);
  return json as T;
}

export function mobileTransferCredits(
  accessToken: string,
  params: { recipientUsername: string; amount: number; description?: string },
) {
  return postRpc<{ txGroupId: string; senderBalance: number; receiverUsername: string }>(
    "transfer_credits_by_username",
    accessToken,
    {
      p_recipient_username: params.recipientUsername,
      p_amount: params.amount,
      p_idempotency_key: `mob-tip-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
      p_description: params.description ?? "Mobile tip",
    },
  );
}

export function mobileClaimReferral(accessToken: string, code: string) {
  return postRpc<{ bonusCredits?: number; alreadyGranted?: boolean }>(
    "claim_referral_bonus",
    accessToken,
    { p_referral_code: code },
  );
}

export async function mobileFetchOpenOpportunities(accessToken?: string) {
  if (!MOBILE_SUPABASE_CONFIG.isConfigured()) return [];
  const res = await fetch(
    `${MOBILE_SUPABASE_CONFIG.url}/rest/v1/opportunities?select=id,title,org,kind,budget_label,location&status=eq.OPEN&order=created_at.desc&limit=20`,
    { headers: buildHeaders(accessToken) },
  );
  if (!res.ok) return [];
  return (await res.json()) as Array<{
    id: string;
    title: string;
    org: string;
    kind: string;
    budget_label: string;
    location: string;
  }>;
}

export async function mobileFetchCommunityChapters(accessToken?: string) {
  if (!MOBILE_SUPABASE_CONFIG.isConfigured()) return [];
  const res = await fetch(
    `${MOBILE_SUPABASE_CONFIG.url}/rest/v1/chapters?select=id,name,city,member_count,verified&order=member_count.desc&limit=12`,
    { headers: buildHeaders(accessToken) },
  );
  if (!res.ok) return [];
  return (await res.json()) as Array<{
    id: string;
    name: string;
    city: string;
    member_count: number;
    verified: boolean;
  }>;
}

export async function mobileFetchSkillDrops(accessToken?: string) {
  if (!MOBILE_SUPABASE_CONFIG.isConfigured()) return [];
  const res = await fetch(
    `${MOBILE_SUPABASE_CONFIG.url}/rest/v1/skill_drops?select=id,title,credit_reward,ends_at&order=ends_at.asc&limit=10`,
    { headers: buildHeaders(accessToken) },
  );
  if (!res.ok) return [];
  return (await res.json()) as Array<{
    id: string;
    title: string;
    credit_reward: number;
    ends_at: string;
  }>;
}

export async function mobileFetchActivePoll(accessToken?: string) {
  if (!MOBILE_SUPABASE_CONFIG.isConfigured()) return null;
  const res = await fetch(
    `${MOBILE_SUPABASE_CONFIG.url}/rest/v1/community_polls?select=id,question,options&is_active=eq.true&order=created_at.desc&limit=1`,
    { headers: buildHeaders(accessToken) },
  );
  if (!res.ok) return null;
  const rows = (await res.json()) as Array<{
    id: string;
    question: string;
    options: Array<{ id: string; label: string }>;
  }>;
  return rows[0] ?? null;
}

export async function mobileVotePoll(accessToken: string, userId: string, pollId: string, optionId: string) {
  const res = await fetch(`${MOBILE_SUPABASE_CONFIG.url}/rest/v1/poll_votes?on_conflict=poll_id,user_id`, {
    method: "POST",
    headers: { ...buildHeaders(accessToken), Prefer: "resolution=merge-duplicates" },
    body: JSON.stringify({ poll_id: pollId, user_id: userId, option_id: optionId }),
  });
  return res.ok;
}

export async function mobileFetchProofFeed(accessToken?: string) {
  if (!MOBILE_SUPABASE_CONFIG.isConfigured()) return [];
  const res = await fetch(
    `${MOBILE_SUPABASE_CONFIG.url}/rest/v1/proof_posts?select=id,author_name,author_username,title,summary,artifact,tag,verified&order=created_at.desc&limit=20`,
    { headers: buildHeaders(accessToken) },
  );
  if (!res.ok) return [];
  return (await res.json()) as Array<{
    id: string;
    author_name: string;
    author_username: string;
    title: string;
    summary: string;
    artifact: string;
    tag: string;
    verified: boolean;
  }>;
}

export async function mobileToggleProofUpvote(accessToken: string, userId: string, postId: string, remove: boolean) {
  if (remove) {
    const res = await fetch(
      `${MOBILE_SUPABASE_CONFIG.url}/rest/v1/proof_upvotes?post_id=eq.${encodeURIComponent(postId)}&user_id=eq.${encodeURIComponent(userId)}`,
      { method: "DELETE", headers: buildHeaders(accessToken) },
    );
    return res.ok;
  }
  const res = await fetch(`${MOBILE_SUPABASE_CONFIG.url}/rest/v1/proof_upvotes`, {
    method: "POST",
    headers: buildHeaders(accessToken),
    body: JSON.stringify({ post_id: postId, user_id: userId }),
  });
  return res.ok;
}

export async function mobileReactToMessage(accessToken: string, userId: string, messageId: string, emoji: string) {
  const res = await fetch(
    `${MOBILE_SUPABASE_CONFIG.url}/rest/v1/message_reactions?on_conflict=message_id,user_id,emoji`,
    {
      method: "POST",
      headers: { ...buildHeaders(accessToken), Prefer: "resolution=merge-duplicates" },
      body: JSON.stringify({ message_id: messageId, user_id: userId, emoji }),
    },
  );
  return res.ok;
}

export interface MobileUserPrefs {
  weekly_goal: number;
  weekly_completed: number;
  density: "compact" | "comfortable" | "spacious";
  high_contrast: boolean;
  reduced_motion: boolean;
  reading_spacing: boolean;
}

export async function mobileLoadPreferences(accessToken: string, userId: string): Promise<MobileUserPrefs | null> {
  if (!MOBILE_SUPABASE_CONFIG.isConfigured()) return null;
  const res = await fetch(
    `${MOBILE_SUPABASE_CONFIG.url}/rest/v1/user_preferences?select=weekly_goal,weekly_completed,density,high_contrast,reduced_motion,reading_spacing&user_id=eq.${encodeURIComponent(userId)}&limit=1`,
    { headers: buildHeaders(accessToken) },
  );
  if (!res.ok) return null;
  const rows = (await res.json()) as MobileUserPrefs[];
  return rows[0] ?? null;
}

export async function mobileSavePreferences(accessToken: string, userId: string, patch: Partial<MobileUserPrefs>) {
  const res = await fetch(`${MOBILE_SUPABASE_CONFIG.url}/rest/v1/user_preferences?on_conflict=user_id`, {
    method: "POST",
    headers: { ...buildHeaders(accessToken), Prefer: "resolution=merge-duplicates" },
    body: JSON.stringify({ user_id: userId, ...patch, updated_at: new Date().toISOString() }),
  });
  return res.ok;
}

export type { PaidProjectRecord };
