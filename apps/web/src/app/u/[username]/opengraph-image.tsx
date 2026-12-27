import { ImageResponse } from "next/og";
import { BRAND } from "@kinora/config";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;

  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          backgroundColor: "#06080F",
          backgroundImage:
            "radial-gradient(circle at 80% 20%, rgba(139,92,246,0.35), transparent 55%)",
          color: "#F4F6FB",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ fontSize: 28, letterSpacing: 6, fontWeight: 700, color: "#C4B5FD" }}>
          {BRAND.name} · PROOF PORTFOLIO
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ fontSize: 72, fontWeight: 700, letterSpacing: -2 }}>
            @{username}
          </div>
          <div style={{ fontSize: 30, color: "#A7B0C4" }}>
            Verified skill exchanges, shipped missions &amp; 5-axis reputation.
          </div>
        </div>
        <div style={{ fontSize: 22, color: "#34D399" }}>
          kinora.app/u/{username}
        </div>
      </div>
    ),
    { ...size },
  );
}
