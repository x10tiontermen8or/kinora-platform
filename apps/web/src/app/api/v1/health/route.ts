import { NextResponse } from "next/server";
import { BRAND } from "@kinora/config";

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: BRAND.name,
    version: "1.0.0",
    timestamp: new Date().toISOString(),
  });
}
