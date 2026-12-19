import { cookies } from "next/headers";
import WorkspaceLayout from "@/components/dashboard/workspace-layout";
import { AUTH_COOKIE_NAME, getAuthUserForToken, type AuthUser } from "@/lib/auth";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  let user: AuthUser | null = null;
  try {
    const token = (await cookies()).get(AUTH_COOKIE_NAME)?.value;
    user = await getAuthUserForToken(token);
  } catch {
    user = null;
  }
  return (
    <WorkspaceLayout user={user}>
      {children}
    </WorkspaceLayout>
  );
}
