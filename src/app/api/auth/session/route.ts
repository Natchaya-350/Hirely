import { getAuthUser } from "@/lib/auth";
import { authJsonResponse } from "@/lib/auth-http";

export async function GET(request: Request) {
  try {
    return authJsonResponse({ signedIn: Boolean(await getAuthUser(request)) });
  } catch {
    return authJsonResponse({ error: "Authentication service is unavailable." }, 503);
  }
}
