import { authCookie, readCookie } from "@/lib/auth";
import { authRedirectResponse } from "@/lib/auth-http";
import {
  completeOAuthLogin,
  consumeOAuthAttempt,
  ExistingOAuthEmailError,
  expiredOAuthStateCookie,
  getAppUrl,
  getOAuthConfig,
  isOAuthProvider,
  OAUTH_STATE_COOKIE,
  stateMatches,
} from "@/lib/oauth";

type RouteContext = { params: Promise<{ provider: string }> };

export const runtime = "nodejs";

function errorRedirect(base: URL, code: string) {
  const location = new URL("/login", base);
  location.searchParams.set("error", code);
  return authRedirectResponse(location, [expiredOAuthStateCookie()]);
}

export async function GET(request: Request, { params }: RouteContext) {
  const { provider: rawProvider } = await params;
  if (!isOAuthProvider(rawProvider)) {
    return authRedirectResponse(new URL("/login?error=provider", request.url), [expiredOAuthStateCookie()]);
  }
  const config = getOAuthConfig();
  if (!config) {
    const appUrl = getAppUrl();
    return appUrl ? errorRedirect(appUrl, "provider") : new Response("OAuth provider is not configured.", { status: 503 });
  }

  const requestUrl = new URL(request.url);
  const state = requestUrl.searchParams.get("state") ?? "";
  const cookieValue = readCookie(request, OAUTH_STATE_COOKIE) ?? "";
  const [cookieProvider, cookieState] = cookieValue.split(".", 2);
  if (
    !state ||
    cookieProvider !== rawProvider ||
    !stateMatches(state, cookieState ?? "")
  ) {
    return errorRedirect(config.appUrl, "oauth");
  }

  try {
    const attempt = await consumeOAuthAttempt(rawProvider, state);
    if (!attempt) return errorRedirect(config.appUrl, "oauth");
    if (requestUrl.searchParams.has("error")) {
      return errorRedirect(config.appUrl, "oauth");
    }
    const code = requestUrl.searchParams.get("code");
    if (!code || code.length > 2_048) return errorRedirect(config.appUrl, "oauth");

    const session = await completeOAuthLogin(rawProvider, config, code, attempt.codeVerifier, request);
    const location = new URL("/dashboard", config.appUrl);
    return authRedirectResponse(location, [
      authCookie(session.token, session.expiresAt),
      expiredOAuthStateCookie(),
    ]);
  } catch (error) {
    if (error instanceof ExistingOAuthEmailError) return errorRedirect(config.appUrl, "existing-account");
    return errorRedirect(config.appUrl, "oauth");
  }
}
