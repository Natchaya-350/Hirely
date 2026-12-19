import AnalysisDetail from "@/components/analysis-detail";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AUTH_COOKIE_NAME, getAuthUserForToken, type AuthUser } from "@/lib/auth";

export default async function AnalysisPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  let user: AuthUser | null = null;
  try {
    const token = (await cookies()).get(AUTH_COOKIE_NAME)?.value;
    user = await getAuthUserForToken(token);
  } catch {
    redirect("/login?error=unavailable");
  }
  if (!user) redirect("/login");
  const { id } = await params;
  return <AnalysisDetail id={id} />;
}
