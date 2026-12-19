import { cookies } from "next/headers";
import LandingPage from "@/components/landing-page";
import { AUTH_COOKIE_NAME, getAuthUserForToken } from "@/lib/auth";

export default async function Home() {
  const token = (await cookies()).get(AUTH_COOKIE_NAME)?.value;
  let signedIn = false;
  try {
    signedIn = Boolean(await getAuthUserForToken(token));
  } catch {
    // Keep the landing page available when the database is unavailable.
  }
  return <LandingPage initialSignedIn={signedIn} />;
}
