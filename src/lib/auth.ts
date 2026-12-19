import "server-only";

import {
  createHash,
  randomBytes,
  scrypt,
  scryptSync,
  timingSafeEqual,
} from "node:crypto";
import type { Prisma } from "@prisma/client";
import { SignJWT, jwtVerify } from "jose";
import { db } from "@/lib/db";

export const AUTH_COOKIE_NAME = "hirely_auth";
export const AUTH_SESSION_LIFETIME_MS = 30 * 24 * 60 * 60 * 1000;

const SCRYPT_COST = 32_768;
const SCRYPT_BLOCK_SIZE = 8;
const SCRYPT_PARALLELIZATION = 1;
const SCRYPT_KEY_LENGTH = 32;
const SCRYPT_MAX_MEMORY = 64 * 1024 * 1024;
const THROTTLE_WINDOW_MS = 15 * 60 * 1000;
const MAX_AUTH_ATTEMPTS = 10;
const JWT_ISSUER = "hirely";
const JWT_AUDIENCE = "hirely-session";
const DUMMY_SALT = Buffer.alloc(16);
const DUMMY_KEY = scryptSync("Hirely invalid account password", DUMMY_SALT, SCRYPT_KEY_LENGTH, {
  N: SCRYPT_COST,
  r: SCRYPT_BLOCK_SIZE,
  p: SCRYPT_PARALLELIZATION,
  maxmem: SCRYPT_MAX_MEMORY,
});

export type AuthUser = {
  id: string;
  email: string;
  name: string | null;
  language: "en" | "th";
};

function hash(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

function sessionSecret() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || Buffer.byteLength(secret, "utf8") < 32) {
    throw new Error("SESSION_SECRET must contain at least 32 bytes.");
  }
  return new TextEncoder().encode(secret);
}

async function verifiedJwtSubject(token: string): Promise<string | null> {
  try {
    const { payload } = await jwtVerify(token, sessionSecret(), {
      algorithms: ["HS256"], issuer: JWT_ISSUER, audience: JWT_AUDIENCE,
    });
    if (typeof payload.sub !== "string" || typeof payload.jti !== "string" || typeof payload.exp !== "number") return null;
    if (!/^[A-Za-z0-9_-]{43}$/.test(payload.jti)) return null;
    return payload.sub;
  } catch {
    return null;
  }
}

function deriveKey(password: string, salt: Buffer) {
  return new Promise<Buffer>((resolve, reject) => {
    scrypt(password, salt, SCRYPT_KEY_LENGTH, {
      N: SCRYPT_COST,
      r: SCRYPT_BLOCK_SIZE,
      p: SCRYPT_PARALLELIZATION,
      maxmem: SCRYPT_MAX_MEMORY,
    }, (error, key) => {
      if (error) reject(error);
      else resolve(key);
    });
  });
}

export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  const key = await deriveKey(password, salt);
  return [
    "scrypt",
    SCRYPT_COST,
    SCRYPT_BLOCK_SIZE,
    SCRYPT_PARALLELIZATION,
    salt.toString("base64url"),
    key.toString("base64url"),
  ].join("$");
}

export async function verifyPassword(password: string, encoded: string | null) {
  const parts = encoded?.split("$") ?? [];
  const validParameters =
    parts.length === 6 &&
    parts[0] === "scrypt" &&
    parts[1] === String(SCRYPT_COST) &&
    parts[2] === String(SCRYPT_BLOCK_SIZE) &&
    parts[3] === String(SCRYPT_PARALLELIZATION);
  const salt = validParameters ? Buffer.from(parts[4], "base64url") : DUMMY_SALT;
  const expected = validParameters ? Buffer.from(parts[5], "base64url") : DUMMY_KEY;
  const validFormat = validParameters && salt.length === 16 && expected.length === SCRYPT_KEY_LENGTH;
  const actual = await deriveKey(password, salt);
  return actual.length === expected.length && timingSafeEqual(actual, expected) && validFormat;
}

export function hashSecret(value: string) {
  return hash(value);
}

export function readCookie(request: Request, name: string) {
  const cookies = request.headers.get("cookie")?.split(";") ?? [];
  const prefix = name + "=";
  const value = cookies.map(cookie => cookie.trim()).find(cookie => cookie.startsWith(prefix));
  return value?.slice(prefix.length);
}

export async function claimLegacyBrowserAnalyses(
  transaction: Prisma.TransactionClient,
  request: Request,
  userId: string,
) {
  const legacyToken = readCookie(request, "hirely_session");
  if (!legacyToken || !/^[A-Za-z0-9_-]{43}$/.test(legacyToken)) return;
  const legacySession = await transaction.browserSession.findFirst({
    where: { tokenHash: hash(legacyToken), expiresAt: { gt: new Date() } },
    select: { id: true },
  });
  if (!legacySession) return;
  await transaction.resumeAnalysis.updateMany({
    where: { browserSessionId: legacySession.id, userId: null },
    data: { browserSessionId: null, userId },
  });
}

export function authCookie(token: string, expiresAt: Date) {
  const maxAge = Math.max(0, Math.floor((expiresAt.getTime() - Date.now()) / 1000));
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${AUTH_COOKIE_NAME}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure}`;
}

export function expiredAuthCookie() {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${AUTH_COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure}`;
}

export async function createAuthSessionInTransaction(
  transaction: Prisma.TransactionClient,
  userId: string,
  request: Request,
) {
  const expiresAt = new Date(Date.now() + AUTH_SESSION_LIFETIME_MS);
  const token = await new SignJWT({})
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setSubject(userId)
    .setJti(randomBytes(32).toString("base64url"))
    .setIssuer(JWT_ISSUER)
    .setAudience(JWT_AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(Math.floor(expiresAt.getTime() / 1000))
    .sign(sessionSecret());
  await transaction.authSession.deleteMany({ where: { expiresAt: { lte: new Date() } } });
  await transaction.authSession.create({
    data: { tokenHash: hash(token), userId, expiresAt },
  });
  await claimLegacyBrowserAnalyses(transaction, request, userId);
  return { token, expiresAt };
}

export async function createAuthSession(userId: string, request: Request) {
  return db.$transaction(transaction => createAuthSessionInTransaction(transaction, userId, request));
}

export async function getAuthUserForToken(token: string | undefined): Promise<AuthUser | null> {
  if (!token || token.length > 2048) return null;
  // Keep existing opaque sessions valid until expiry; new sessions use JWT.
  const legacy = /^[A-Za-z0-9_-]{43}$/.test(token);
  const subject = legacy ? null : await verifiedJwtSubject(token);
  if (!legacy && !subject) return null;
  const session = await db.authSession.findUnique({
    where: { tokenHash: hash(token) },
    select: {
      id: true,
      expiresAt: true,
      user: { select: { id: true, email: true, name: true, language: true } },
    },
  });
  if (!session) return null;
  if (subject && session.user.id !== subject) return null;
  if (session.expiresAt <= new Date()) {
    await db.authSession.deleteMany({ where: { id: session.id } });
    return null;
  }
  return session.user;
}

export async function getAuthUser(request: Request) {
  return getAuthUserForToken(readCookie(request, AUTH_COOKIE_NAME));
}

export async function checkAuthThrottle(request: Request, email: string, purpose: "login" | "signup") {
  const forwardedFor = request.headers.get("x-real-ip") ?? "unknown";
  const throttleKey = hash(`${purpose}\0${email}\0${forwardedFor.trim().slice(0, 128)}`);
  const now = new Date();
  const [entry] = await db.$queryRaw<Array<{ attempts: number }>>`
    INSERT INTO "AuthThrottle" ("key", "windowStartedAt", "attempts")
    VALUES (${throttleKey}, ${now}, 1)
    ON CONFLICT ("key")
    DO UPDATE SET
      "attempts" = CASE
        WHEN "AuthThrottle"."windowStartedAt" <= ${new Date(now.getTime() - THROTTLE_WINDOW_MS)}
          THEN 1
        ELSE "AuthThrottle"."attempts" + 1
      END,
      "windowStartedAt" = CASE
        WHEN "AuthThrottle"."windowStartedAt" <= ${new Date(now.getTime() - THROTTLE_WINDOW_MS)}
          THEN ${now}
        ELSE "AuthThrottle"."windowStartedAt"
      END
    RETURNING "attempts"
  `;
  await db.authThrottle.deleteMany({
    where: { windowStartedAt: { lt: new Date(now.getTime() - 24 * 60 * 60 * 1000) } },
  });
  return entry.attempts > MAX_AUTH_ATTEMPTS;
}

export async function clearAuthThrottle(request: Request, email: string, purpose: "login" | "signup") {
  const forwardedFor = request.headers.get("x-real-ip") ?? "unknown";
  await db.authThrottle.deleteMany({
    where: { key: hash(`${purpose}\0${email}\0${forwardedFor.trim().slice(0, 128)}`) },
  });
}

export function isUniqueConstraintError(error: unknown) {
  return typeof error === "object" && error !== null && "code" in error &&
    error.code === "P2002";
}
