import { isSameOriginRequest } from "@/lib/browser-session";
import { authJsonResponse } from "@/lib/auth-http";
import { AUTH_COOKIE_NAME, expiredAuthCookie, hashSecret, readCookie } from "@/lib/auth";
import { db } from "@/lib/db";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return authJsonResponse({ error: "Request origin could not be verified." }, 403);
  }
  const token = readCookie(request, AUTH_COOKIE_NAME);
  if (token && token.length <= 2048 && /^(?:[A-Za-z0-9_-]{43}|[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)$/.test(token)) {
    try {
      await db.authSession.deleteMany({ where: { tokenHash: hashSecret(token) } });
    } catch {
      return authJsonResponse({ error: "Could not sign out. Please try again." }, 503);
    }
  }
  return authJsonResponse({ signedOut: true }, 200, expiredAuthCookie());
}
