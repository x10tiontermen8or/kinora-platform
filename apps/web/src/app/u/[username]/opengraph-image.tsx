import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  const handle = username.replace(/[^a-zA-Z0-9._-]/g, "").slice(0, 32) || "builder";

  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "linear-gradient(135deg, #0b0d10 0%, #171b22 60%, #241812 100%)",
          padding: 64,
          color: "#f5f5f4",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              background: "#FF6600",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 22,
              fontWeight: 800,
              color: "#fff",
            }}
          >
            K
          </div>
          <span style={{ fontSize: 24, fontWeight: 700, letterSpacing: 2 }}>KINORA</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <span style={{ fontSize: 22, color: "#ff944d", textTransform: "uppercase", letterSpacing: 3 }}>
            Verified Proof Portfolio
          </span>
          <span style={{ fontSize: 72, fontWeight: 800, letterSpacing: -2 }}>@{handle}</span>
          <span style={{ fontSize: 28, color: "#c2c6d0" }}>
            Skill swaps · Shipped missions · Peer-verified deliverables
          </span>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 20, color: "#9298a6" }}>
          <span>kinora.app/u/{handle}</span>
          <span style={{ color: "#FF6600", fontWeight: 700 }}>Proof over résumés</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
