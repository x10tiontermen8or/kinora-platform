import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "linear-gradient(135deg, #0b0d10 0%, #1a1e26 65%, #2b180c 100%)",
          padding: 64,
          color: "#f5f5f4",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 40, height: 40, borderRadius: 10, background: "#FF6600", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800 }}>K</div>
          <span style={{ fontSize: 22, fontWeight: 700, letterSpacing: 2 }}>KINORA PROOF FEED</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <span style={{ fontSize: 64, fontWeight: 800, letterSpacing: -2 }}>Shipped Work, Verified.</span>
          <span style={{ fontSize: 28, color: "#c2c6d0" }}>Explore real GitHub PRs, Figma systems, hardware demos & live launches.</span>
        </div>
        <div style={{ fontSize: 20, color: "#ff944d" }}>Upvotes · Threaded reviews · Endorsements</div>
      </div>
    ),
    { ...size },
  );
}
