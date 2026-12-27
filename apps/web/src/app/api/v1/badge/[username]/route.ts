import { NextResponse } from "next/server";
import { BRAND } from "@kinora/config";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ username: string }> },
) {
  const { username } = await params;
  const safeUser = username.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 24) || "builder";

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="268" height="28" role="img" aria-label="${BRAND.name}: @${safeUser}">
  <rect width="268" height="28" rx="6" fill="#111318"/>
  <rect x="1" y="1" width="266" height="26" rx="5" fill="none" stroke="#ff6600" stroke-opacity="0.6"/>
  <circle cx="14" cy="14" r="4.5" fill="#ff6600"/>
  <text x="26" y="18" fill="#f5f5f4" font-family="Inter,Arial,sans-serif" font-size="11" font-weight="600">${BRAND.name}</text>
  <text x="86" y="18" fill="#b4b8c2" font-family="Inter,Arial,sans-serif" font-size="11">@${safeUser} · Verified Builder</text>
</svg>`;

  return new NextResponse(svg, {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
