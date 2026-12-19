import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import UploadWorkspace from "@/components/dashboard/upload-workspace";
import { AUTH_COOKIE_NAME, getAuthUserForToken, type AuthUser } from "@/lib/auth";

export default async function DashboardPage() {
  let user: AuthUser | null = null;
  try {
    const token = (await cookies()).get(AUTH_COOKIE_NAME)?.value;
    user = await getAuthUserForToken(token);
  } catch {
    redirect("/login?error=unavailable");
  }
  if (!user) redirect("/login");
  return <UploadWorkspace />;
}
