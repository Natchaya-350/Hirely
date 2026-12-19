import "server-only";

import { timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { db } from "@/lib/db";
import { createAuthSession, hashSecret, isUniqueConstraintError } from "@/lib/auth";

export const OAUTH_STATE_COOKIE = "hirely_oauth_state";
export type OAuthProvider = "google";

type OAuthConfig = { clientId: string; clientSecret: string; appUrl: URL };
type OAuthIdentity = { accountId: string; email: string; name: string };

export class ExistingOAuthEmailError extends Error {}

export function getAppUrl() {
  const configuredAppUrl = process.env.APP_URL ??
    (process.env.NODE_ENV === "production" ? "" : "http://localhost:3000");
  if (!configuredAppUrl) return null;
  try {
    const appUrl = new URL(configuredAppUrl);
    if (appUrl.protocol !== "https:" && appUrl.hostname !== "localhost") return null;
    if (appUrl.pathname !== "/" || appUrl.search || appUrl.hash) return null;
    return appUrl;
  } catch {
    return null;
  }
}

export function getOAuthConfig(): OAuthConfig | null {
  // Google OAuth is disabled; retain its configuration for future reactivation.
  /*
  const appUrl = getAppUrl();
  const clientId = process.env.GOOGLE_OAUTH_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_OAUTH_CLIENT_SECRET;
  if (!clientId || !clientSecret || !appUrl) return null;
  return { clientId, clientSecret, appUrl };
  */
  return null;
}

export function isOAuthProvider(value: string): value is OAuthProvider {
  return value === "google";
}

export function oauthCallbackUrl(provider: OAuthProvider, appUrl: URL) {
  return new URL(`/api/auth/oauth/${provider}/callback`, appUrl);
}

export function oauthStateCookie(provider: OAuthProvider, state: string) {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${OAUTH_STATE_COOKIE}=${provider}.${state}; Path=/; HttpOnly; SameSite=Lax; Max-Age=600${secure}`;
}

export function expiredOAuthStateCookie() {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${OAUTH_STATE_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure}`;
}

export function stateMatches(expected: string, actual: string) {
  const left = Buffer.from(expected);
  const right = Buffer.from(actual);
  return left.length === right.length && timingSafeEqual(left, right);
}

export async function consumeOAuthAttempt(provider: OAuthProvider, state: string) {
  const [attempt] = await db.$queryRaw<Array<{ codeVerifier: string }>>`
    DELETE FROM "OAuthAttempt"
    WHERE "stateHash" = ${hashSecret(state)}
      AND "provider" = ${provider}::"OAuthProvider"
      AND "expiresAt" > CURRENT_TIMESTAMP
    RETURNING "codeVerifier"
  `;
  return attempt ?? null;
}

async function fetchJson(url: string, init: RequestInit) {
  const response = await fetch(url, {
    ...init,
    signal: AbortSignal.timeout(10_000),
    cache: "no-store",
  });
  if (!response.ok) throw new Error("OAuth provider request failed.");
  return response.json() as Promise<unknown>;
}

async function googleIdentity(config: OAuthConfig, code: string, verifier: string): Promise<OAuthIdentity> {
  const tokenResponse = z.object({
    access_token: z.string().min(1),
  }).safeParse(await fetchJson("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" },
    body: new URLSearchParams({
      code,
      client_id: config.clientId,
      client_secret: config.clientSecret,
      redirect_uri: oauthCallbackUrl("google", config.appUrl).toString(),
      grant_type: "authorization_code",
      code_verifier: verifier,
    }),
  }));
  if (!tokenResponse.success) throw new Error("OAuth provider returned an invalid response.");

  const profile = z.object({
    sub: z.string().min(1),
    email: z.email(),
    email_verified: z.boolean(),
    name: z.string().optional(),
  }).safeParse(await fetchJson("https://openidconnect.googleapis.com/v1/userinfo", {
    headers: { Authorization: `Bearer ${tokenResponse.data.access_token}` },
  }));
  if (!profile.success || !profile.data.email_verified) {
    throw new Error("OAuth provider did not verify this email.");
  }
  return {
    accountId: profile.data.sub,
    email: profile.data.email.trim().toLowerCase(),
    name: profile.data.name?.trim() || profile.data.email.split("@")[0],
  };
}

async function findOrCreateOAuthUser(provider: OAuthProvider, identity: OAuthIdentity) {
  try {
    return await db.$transaction(async transaction => {
      const linked = await transaction.oAuthAccount.findUnique({
        where: { provider_providerAccountId: { provider, providerAccountId: identity.accountId } },
        include: { user: true },
      });
      if (linked) return linked.user;

      const existing = await transaction.user.findUnique({ where: { email: identity.email } });
      // Do not attach a new provider to an existing email automatically. That
      // would let someone who registered an unverified email take over its account.
      if (existing) throw new ExistingOAuthEmailError();
      const user = await transaction.user.create({
        data: { email: identity.email, name: identity.name, emailVerified: true },
      });
      await transaction.oAuthAccount.create({
        data: { provider, providerAccountId: identity.accountId, userId: user.id },
      });
      return user;
    });
  } catch (error) {
    if (!isUniqueConstraintError(error)) throw error;
    const linked = await db.oAuthAccount.findUnique({
      where: { provider_providerAccountId: { provider, providerAccountId: identity.accountId } },
      include: { user: true },
    });
    if (linked) return linked.user;
    throw error;
  }
}

export async function completeOAuthLogin(
  provider: OAuthProvider,
  config: OAuthConfig,
  code: string,
  verifier: string,
  request: Request,
) {
  const identity = await googleIdentity(config, code, verifier);
  const user = await findOrCreateOAuthUser(provider, identity);
  return createAuthSession(user.id, request);
}
