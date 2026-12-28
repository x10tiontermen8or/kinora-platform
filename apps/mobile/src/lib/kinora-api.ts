import type { PaidProjectRecord } from "@kinora/types";
import { MOBILE_SUPABASE_CONFIG } from "./supabase";

/**
 * Lightweight zero-dependency REST/RPC helpers for Expo Android.
 * Shares exact RPC names and @kinora/types with apps/web.
 */
async function postRpc<T>(fn: string, accessToken: string, body: Record<string, unknown>): Promise<T> {
  if (!MOBILE_SUPABASE_CONFIG.isConfigured()) {
    throw new Error("Configure EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY.");
  }
  const res = await fetch(`${MOBILE_SUPABASE_CONFIG.url}/rest/v1/rpc/${fn}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: MOBILE_SUPABASE_CONFIG.anonKey,
      Authorization: `Bearer ${accessToken}`,
    },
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
    {
      headers: {
        apikey: MOBILE_SUPABASE_CONFIG.anonKey,
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      },
    },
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

export type { PaidProjectRecord };
