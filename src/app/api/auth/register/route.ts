import { isSameOriginRequest } from "@/lib/browser-session";
import { authJsonResponse, readAuthJson } from "@/lib/auth-http";
import { db } from "@/lib/db";
import { authCookie, checkAuthThrottle, createAuthSessionInTransaction, hashPassword, isUniqueConstraintError } from "@/lib/auth";
import { signUpSchema } from "@/lib/schemas";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return authJsonResponse({ error: "Request origin could not be verified." }, 403);
  }

  let input: ReturnType<typeof signUpSchema.parse>;
  try {
    input = signUpSchema.parse(await readAuthJson(request));
  } catch {
    return authJsonResponse({ error: "Enter a valid name and email. Your password must have at least 8 characters, including a lowercase letter, an uppercase letter, and a number." }, 400);
  }

  try {
    if (await checkAuthThrottle(request, input.email, "signup")) {
      return authJsonResponse({ error: "Too many attempts. Try again in 15 minutes." }, 429);
    }

    const passwordHash = await hashPassword(input.password);
    try {
      const session = await db.$transaction(async transaction => {
        const user = await transaction.user.create({
          data: {
            name: input.name,
            email: input.email,
            passwordHash,
            emailVerified: false,
          },
          select: { id: true },
        });
        return createAuthSessionInTransaction(transaction, user.id, request);
      });
      return authJsonResponse({ signedIn: true }, 201, authCookie(session.token, session.expiresAt));
    } catch (error) {
      if (!isUniqueConstraintError(error)) throw error;
      return authJsonResponse({ error: "Could not create an account. If you already registered, sign in instead." }, 409);
    }
  } catch {
    return authJsonResponse({ error: "Account registration is temporarily unavailable." }, 503);
  }
}
