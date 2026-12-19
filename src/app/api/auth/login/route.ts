import { isSameOriginRequest } from "@/lib/browser-session";
import { authCookie, createAuthSession, checkAuthThrottle, clearAuthThrottle, verifyPassword } from "@/lib/auth";
import { authJsonResponse, readAuthJson } from "@/lib/auth-http";
import { db } from "@/lib/db";
import { signInSchema } from "@/lib/schemas";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return authJsonResponse({ error: "Request origin could not be verified." }, 403);
  }

  let input: ReturnType<typeof signInSchema.parse>;
  try {
    input = signInSchema.parse(await readAuthJson(request));
  } catch {
    return authJsonResponse({ error: "Enter a valid email and password." }, 400);
  }

  try {
    if (await checkAuthThrottle(request, input.email, "login")) {
      return authJsonResponse({ error: "Too many attempts. Try again in 15 minutes." }, 429);
    }
    const user = await db.user.findUnique({
      where: { email: input.email },
      select: { id: true, passwordHash: true },
    });
    const validPassword = await verifyPassword(input.password, user?.passwordHash ?? null);
    if (!user || !validPassword) {
      return authJsonResponse({ error: "Email or password is incorrect." }, 401);
    }

    await clearAuthThrottle(request, input.email, "login");
    const session = await createAuthSession(user.id, request);
    return authJsonResponse({ signedIn: true }, 200, authCookie(session.token, session.expiresAt));
  } catch {
    return authJsonResponse({ error: "Sign in is temporarily unavailable." }, 503);
  }
}
