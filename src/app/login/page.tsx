import AuthScreen from "@/components/auth/auth-screen";
import { getOAuthConfig } from "@/lib/oauth";

type LoginPageProps = {
  searchParams: Promise<{ error?: string }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { error } = await searchParams;
  return (
    <AuthScreen
      mode="login"
      googleEnabled={Boolean(getOAuthConfig())}
      errorCode={error}
    />
  );
}
