import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";

function base64Url(input: Buffer | string): string {
  return Buffer.from(input)
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

/**
 * #1 LiveKit / WebRTC SFU Token Endpoint
 * Signs a real HS256 LiveKit access token when LIVEKIT_API_KEY & LIVEKIT_API_SECRET are set.
 * Falls back cleanly to a signaling-ready status in local/preview environments.
 */
export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      roomName?: string;
      participantName?: string;
      isHost?: boolean;
    };
    const roomName = (body?.roomName ?? "").trim();
    const identity = (body?.participantName ?? "guest").trim().slice(0, 64);

    if (!roomName) {
      return NextResponse.json({ error: "roomName is required." }, { status: 400 });
    }

    const apiKey = process.env.LIVEKIT_API_KEY;
    const apiSecret = process.env.LIVEKIT_API_SECRET;
    const wsUrl = process.env.NEXT_PUBLIC_LIVEKIT_URL;

    if (!apiKey || !apiSecret || !wsUrl) {
      return NextResponse.json({
        mode: "LOCAL_PREVIEW",
        roomName,
        identity,
        isHost: Boolean(body?.isHost),
        note: "Set LIVEKIT_API_KEY, LIVEKIT_API_SECRET, and NEXT_PUBLIC_LIVEKIT_URL in server env to enable multi-device HD WebRTC SFU streaming.",
      });
    }

    const now = Math.floor(Date.now() / 1000);
    const header = base64Url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
    const payload = base64Url(
      JSON.stringify({
        iss: apiKey,
        sub: identity,
        nbf: now - 10,
        exp: now + 3600,
        video: {
          roomJoin: true,
          room: roomName,
          canPublish: true,
          canSubscribe: true,
          canPublishData: true,
          roomAdmin: Boolean(body?.isHost),
        },
        name: identity,
      }),
    );

    const signature = base64Url(
      crypto.createHmac("sha256", apiSecret).update(`${header}.${payload}`).digest(),
    );

    return NextResponse.json({
      mode: "LIVEKIT_READY",
      wsUrl,
      token: `${header}.${payload}.${signature}`,
      roomName,
      expiresInSeconds: 3600,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not sign room token." },
      { status: 500 },
    );
  }
}
