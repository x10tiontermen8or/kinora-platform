export interface DigestEmailPayload {
  to: string;
  name?: string;
  subject?: string;
  highlights?: string[];
  ctaUrl?: string;
}

export interface EmailSendResult {
  delivered: boolean;
  mode: "RESEND_LIVE" | "DRY_RUN_LOGGED";
  providerId?: string;
  error?: string;
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch] ?? ch);
}

export function buildDigestHtml(payload: DigestEmailPayload): string {
  const name = escapeHtml(payload.name ?? "Builder");
  const subject = escapeHtml(payload.subject ?? "Your Weekly KINORA Digest");
  const ctaUrl = escapeHtml(payload.ctaUrl ?? "https://kinora.app/dashboard");
  const items = (payload.highlights && payload.highlights.length > 0
    ? payload.highlights
    : [
        "New complementary SmartMatch swaps are waiting on Discover.",
        "Active 48-hour Skill Drops are open in Community.",
        "Log proof on finished mission tasks to keep your streak growing.",
      ]
  )
    .map((line) => `<li style="margin:6px 0;color:#374151">${escapeHtml(line)}</li>`)
    .join("");

  return `<!doctype html>
<html lang="en">
<body style="font-family:system-ui,-apple-system,sans-serif;background:#f6f6ef;padding:24px;color:#111318">
  <div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:16px;padding:28px;border:1px solid #e5e7eb">
    <div style="font-size:18px;font-weight:800;letter-spacing:0.06em;color:#FF6600">KINORA</div>
    <h1 style="font-size:20px;margin:12px 0 8px">${subject}</h1>
    <p style="font-size:14px;color:#525866;margin:0 0 16px">Hi ${name}, here&apos;s what moved in your ecosystem this week:</p>
    <ul style="font-size:14px;padding-left:18px;margin:0 0 22px">${items}</ul>
    <a href="${ctaUrl}" style="display:inline-block;background:#FF6600;color:#ffffff;text-decoration:none;font-weight:600;font-size:13px;padding:10px 20px;border-radius:999px">Open KINORA Dashboard</a>
    <p style="font-size:11px;color:#9ca3af;margin-top:24px">You received this because email digests are enabled in KINORA Settings.</p>
  </div>
</body>
</html>`;
}

/** Sends email via Resend REST API when RESEND_API_KEY is set; otherwise performs a safe dry-run. */
export async function sendDigestEmail(payload: DigestEmailPayload): Promise<EmailSendResult> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM ?? "KINORA <digest@kinora.app>";

  if (!apiKey) {
    return { delivered: false, mode: "DRY_RUN_LOGGED" };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [payload.to],
        subject: payload.subject ?? "Your Weekly KINORA Digest",
        html: buildDigestHtml(payload),
      }),
    });
    const json = (await res.json().catch(() => ({}))) as { id?: string; message?: string };
    if (!res.ok) {
      return { delivered: false, mode: "RESEND_LIVE", error: json.message ?? `HTTP ${res.status}` };
    }
    return { delivered: true, mode: "RESEND_LIVE", providerId: json.id };
  } catch (err) {
    return {
      delivered: false,
      mode: "RESEND_LIVE",
      error: err instanceof Error ? err.message : "Network error",
    };
  }
}
