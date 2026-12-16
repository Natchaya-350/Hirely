import "server-only";

import { createHash, randomBytes } from "node:crypto";
import { db } from "@/lib/db";

const COOKIE_NAME = "hirely_session";
const SESSION_LIFETIME_MS = 30 * 24 * 60 * 60 * 1000;
const REFRESH_BEFORE_MS = 7 * 24 * 60 * 60 * 1000;

export async function getBrowserSession(request: Request) {
  const now = new Date();
  const rawCookie = request.headers.get("cookie") ?? "";
  await db.browserSession.deleteMany({ where: { expiresAt: { lte: now } } });
  const token = rawCookie
    .split(";")
    .map(part => part.trim())
    .find(part => part.startsWith(COOKIE_NAME + "="))
    ?.slice(COOKIE_NAME.length + 1);

  if (token && /^[A-Za-z0-9_-]{43}$/.test(token)) {
    const tokenHash = createHash("sha256").update(token).digest("hex");
    const session = await db.browserSession.findUnique({ where: { tokenHash } });

    if (session && session.expiresAt > now) {
      if (session.expiresAt.getTime() - now.getTime() < REFRESH_BEFORE_MS) {
        const expiresAt = new Date(now.getTime() + SESSION_LIFETIME_MS);
        await db.browserSession.update({ where: { id: session.id }, data: { expiresAt } });
        return {
          id: session.id,
          cookie: createSessionCookie(token, expiresAt),
        };
      }
      return { id: session.id, cookie: undefined };
    }

    if (session) {
      await db.browserSession.delete({ where: { id: session.id } });
    }
  }

  const newToken = randomBytes(32).toString("base64url");
  const expiresAt = new Date(now.getTime() + SESSION_LIFETIME_MS);
  const tokenHash = createHash("sha256").update(newToken).digest("hex");
  const session = await db.browserSession.create({
    data: { tokenHash, expiresAt },
    select: { id: true },
  });

  return {
    id: session.id,
    cookie: createSessionCookie(newToken, expiresAt),
  };
}

function createSessionCookie(token: string, expiresAt: Date) {
  const maxAge = Math.max(0, Math.floor((expiresAt.getTime() - Date.now()) / 1000));
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return COOKIE_NAME + "=" + token + "; Path=/; HttpOnly; SameSite=Lax; Max-Age=" + maxAge + secure;
}

export function isSameOriginRequest(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).origin === new URL(request.url).origin;
  } catch {
    return false;
  }
}

export function jsonResponse(
  body: unknown,
  status = 200,
  cookie?: string,
) {
  const headers = new Headers({ "Cache-Control": "private, no-store" });
  if (cookie) headers.set("Set-Cookie", cookie);
  return Response.json(body, { status, headers });
}
