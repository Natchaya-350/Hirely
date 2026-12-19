import { createHash, randomBytes } from "node:crypto";
import { db } from "@/lib/db";
import { hashSecret } from "@/lib/auth";
import { authRedirectResponse } from "@/lib/auth-http";
import {
  getAppUrl,
  getOAuthConfig,
  isOAuthProvider,
  oauthCallbackUrl,
  oauthStateCookie,
} from "@/lib/oauth";

type RouteContext = { params: Promise<{ provider: string }> };

export const runtime = "nodejs";

export async function GET(request: Request, { params }: RouteContext) {
  const { provider: rawProvider } = await params;
  if (!isOAuthProvider(rawProvider)) {
    const appUrl = getAppUrl();
    return appUrl
      ? authRedirectResponse(new URL("/login?error=provider", appUrl))
      : new Response("OAuth provider is not configured.", { status: 503 });
  }
  const config = getOAuthConfig();
  if (!config) {
    const appUrl = getAppUrl();
    return appUrl
      ? authRedirectResponse(new URL("/login?error=provider", appUrl))
      : new Response("OAuth provider is not configured.", { status: 503 });
  }

  try {
    const state = randomBytes(32).toString("base64url");
    const codeVerifier = randomBytes(32).toString("base64url");
    const codeChallenge = createHash("sha256").update(codeVerifier).digest("base64url");
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
    await db.oAuthAttempt.deleteMany({ where: { expiresAt: { lte: new Date() } } });
    await db.oAuthAttempt.create({
      data: {
        stateHash: hashSecret(state),
        provider: rawProvider,
        codeVerifier,
        expiresAt,
      },
    });

    const authorizationUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
    authorizationUrl.search = new URLSearchParams({
      client_id: config.clientId,
      redirect_uri: oauthCallbackUrl(rawProvider, config.appUrl).toString(),
      response_type: "code",
      scope: "openid email profile",
      state,
      code_challenge: codeChallenge,
      code_challenge_method: "S256",
    }).toString();

    return new Response(null, {
      status: 302,
      headers: {
        Location: authorizationUrl.toString(),
        "Cache-Control": "private, no-store",
        "Set-Cookie": oauthStateCookie(rawProvider, state),
      },
    });
  } catch {
    return authRedirectResponse(new URL("/login?error=unavailable", config.appUrl));
  }
}
