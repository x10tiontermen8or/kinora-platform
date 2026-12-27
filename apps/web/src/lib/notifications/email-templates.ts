import { BRAND } from "@kinora/config";

function wrap(title: string, body: string, ctaLabel: string, ctaUrl: string): string {
  return `<!doctype html>
<html>
  <body style="margin:0;padding:32px;background:#f6f6ef;font-family:Inter,Arial,sans-serif;color:#111318;">
    <table width="100%" style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e5e5df;border-radius:16px;padding:32px;">
      <tr><td>
        <p style="margin:0 0 16px;font-size:12px;font-weight:700;letter-spacing:0.16em;color:#ff6600;">${BRAND.name}</p>
        <h1 style="margin:0 0 12px;font-size:22px;letter-spacing:-0.02em;">${title}</h1>
        <p style="margin:0 0 24px;font-size:14px;line-height:1.6;color:#374151;">${body}</p>
        <a href="${ctaUrl}" style="display:inline-block;background:#ff6600;color:#ffffff;text-decoration:none;font-size:13px;font-weight:600;padding:10px 20px;border-radius:999px;">${ctaLabel}</a>
      </td></tr>
    </table>
  </body>
</html>`;
}

export const emailTemplates = {
  welcome: (name: string, appUrl: string) => ({
    subject: `Welcome to ${BRAND.name} — +100 starter credits added`,
    html: wrap(
      `Welcome, ${name}.`,
      `Your profile and immutable credit ledger are ready with +100 starter credits. Add what you can teach and what you want to learn to unlock SmartMatch.`,
      "Finish 60s onboarding",
      `${appUrl}/onboarding`,
    ),
  }),
  exchangeProposal: (senderName: string, skillSummary: string, appUrl: string) => ({
    subject: `${senderName} proposed a skill exchange on ${BRAND.name}`,
    html: wrap(
      "New skill exchange proposal",
      `${senderName} wants to collaborate: "${skillSummary}". Review the terms and proposed slot before accepting.`,
      "View proposal",
      `${appUrl}/exchanges`,
    ),
  }),
  circularLoopFound: (loopSummary: string, appUrl: string) => ({
    subject: `3-way skill loop detected on ${BRAND.name}`,
    html: wrap(
      "A 3-way loop matches your skills",
      `${loopSummary} Nothing commits until all three participants accept within 48 hours.`,
      "Review loop",
      `${appUrl}/discover`,
    ),
  }),
};
