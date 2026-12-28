import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { makeRequestId } from "@/lib/observability";
import { checkRateLimitAsync, clientKeyFromRequest } from "@/lib/rate-limit";

export async function middleware(request: NextRequest) {
  const requestId = request.headers.get("x-request-id") ?? makeRequestId();

  // Global sliding-window rate limit for versioned API endpoints (#3)
  if (request.nextUrl.pathname.startsWith("/api/v1/")) {
    const rl = await checkRateLimitAsync(clientKeyFromRequest(request, "api-v1"), 120, 60);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Rate limit exceeded. Please retry shortly." },
        {
          status: 429,
          headers: {
            "x-request-id": requestId,
            "X-RateLimit-Limit": String(rl.limit),
            "X-RateLimit-Remaining": "0",
            "Retry-After": String(Math.max(1, Math.ceil((rl.resetAt - Date.now()) / 1000))),
          },
        },
      );
    }
  }

  let response = NextResponse.next({ request });
  response.headers.set("x-request-id", requestId);

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) return response;

  // Fast path: skip remote Supabase auth check when no session cookie exists
  const hasAuthCookie = request.cookies
    .getAll()
    .some((cookie) => cookie.name.startsWith("sb-") && cookie.name.includes("auth-token"));

  if (!hasAuthCookie) return response;

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        response.headers.set("x-request-id", requestId);
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
      },
    },
  });

  // Refresh auth token silently if a session cookie exists
  await supabase.auth.getUser();
  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
