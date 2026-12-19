import AuthScreen from "@/components/auth/auth-screen";
import { getOAuthConfig } from "@/lib/oauth";

export default function RegisterPage() {
  return (
    <AuthScreen
      mode="register"
      googleEnabled={Boolean(getOAuthConfig())}
    />
  );
}
