import { NextResponse } from "next/server";

/** Consistent JSON response envelopes for KINORA v1 API route handlers. */

export function okJson<T>(data: T, status = 200): NextResponse {
  return NextResponse.json(data, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

export function errJson(message: string, status = 400, code?: string): NextResponse {
  return NextResponse.json(
    { error: message, ...(code ? { code } : {}) },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}
