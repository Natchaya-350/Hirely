"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLanguage, LanguageToggle } from "@/components/language-provider";
import { HirelyMark } from "@/components/hirely-mark";
import { signUpSchema } from "@/lib/schemas";
import { ArrowLeft } from "lucide-react";

type AuthScreenProps = {
  mode: "login" | "register";
  googleEnabled: boolean;
  errorCode?: string;
};

export default function AuthScreen({
  mode,
  googleEnabled,
  errorCode,
}: AuthScreenProps) {
  const { t } = useLanguage();
  const router = useRouter();
  const registering = mode === "register";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(errorCode ? oauthMessage(errorCode) : "");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (registering && !signUpSchema.shape.password.safeParse(password).success) {
      setError(t("Use at least 8 characters, including a lowercase letter, an uppercase letter, and a number."));
      return;
    }
    setBusy(true);
    try {
      const response = await fetch(registering ? "/api/auth/register" : "/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(registering ? { name, email, password } : { email, password }),
      });
      const result = await response.json() as { error?: string; signedIn?: boolean };
      if (!response.ok) {
        setError(t(result.error ?? "Authentication failed. Please try again."));
        return;
      }
      if (!result.signedIn) throw new Error("Missing session confirmation.");
      router.replace("/dashboard");
      router.refresh();
    } catch {
      setError(t("Authentication service is unavailable. Try again later."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-12">
      <Link href="/" className="absolute left-4 top-4 z-20 inline-flex items-center gap-2 rounded-lg px-2 py-2 text-body-sm text-on-surface-variant hover:bg-surface-subtle hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink">
        <ArrowLeft className="size-4" aria-hidden />{t("Back to home")}
      </Link>
      <div className="absolute right-4 top-4 z-20"><LanguageToggle /></div>
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center" aria-hidden="true">
        <div className="h-96 w-96 rounded-full bg-primary-container opacity-70 blur-3xl" />
      </div>
      <section className="relative z-10 flex w-full max-w-[420px] flex-col gap-6 rounded-xl border border-outline bg-surface p-6 shadow-sm sm:p-8">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="flex size-10 items-center justify-center rounded-lg bg-ink text-on-primary">
            <HirelyMark className="size-5" />
          </div>
          <div className="flex flex-col gap-1">
            <h1 className="text-headline-md text-on-surface">
              {registering ? t("Create your Hirely account") : <>{t("Welcome back to")} <Link href="/" className="hover:underline">Hirely</Link></>}
            </h1>
            <p className="text-body-sm text-on-surface-variant">
              {registering
                ? t("Save your resume analyses and continue practicing interviews.")
                : t("Sign in to access your resume analyses and mock interviews.")}
            </p>
          </div>
        </div>

        {googleEnabled && (
          <>
            <GoogleButton enabled label={t("Continue with Google")} />
            <div className="flex items-center gap-3">
              <div className="h-px flex-1 bg-outline" />
              <span className="text-label-sm text-on-surface-muted">{t("or")}</span>
              <div className="h-px flex-1 bg-outline" />
            </div>
          </>
        )}

        <form onSubmit={submit} className="flex flex-col gap-4" aria-busy={busy}>
          {registering && (
            <label className="flex flex-col gap-1.5">
              <span className="text-label-md text-on-surface">{t("Name")}</span>
              <input
                autoComplete="name"
                required
                minLength={1}
                maxLength={100}
                value={name}
                onChange={event => setName(event.target.value)}
                className="rounded-lg border border-outline bg-surface px-3 py-2.5 text-body-md outline-none focus-visible:ring-2 focus-visible:ring-ink"
              />
            </label>
          )}
          <label className="flex flex-col gap-1.5">
            <span className="text-label-md text-on-surface">{t("Email")}</span>
            <input
              type="email"
              autoComplete="email"
              required
              maxLength={320}
              value={email}
              onChange={event => setEmail(event.target.value)}
              className="rounded-lg border border-outline bg-surface px-3 py-2.5 text-body-md outline-none focus-visible:ring-2 focus-visible:ring-ink"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-label-md text-on-surface">{t("Password")}</span>
            <input
              type="password"
              autoComplete={registering ? "new-password" : "current-password"}
              required
              minLength={registering ? 8 : 1}
              maxLength={128}
              value={password}
              onChange={event => setPassword(event.target.value)}
              className="rounded-lg border border-outline bg-surface px-3 py-2.5 text-body-md outline-none focus-visible:ring-2 focus-visible:ring-ink"
            />
            {registering && <span className="text-body-sm text-on-surface-muted">{t("Use at least 8 characters, including a lowercase letter, an uppercase letter, and a number.")}</span>}
          </label>
          {error && <p role="alert" className="text-body-sm text-error-outline">{error}</p>}
          <button
            type="submit"
            disabled={busy}
            className="inline-flex w-full items-center justify-center rounded-lg bg-ink px-4 py-3 text-label-lg text-on-primary transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-60"
          >
            {busy
              ? t("Please wait...")
              : registering ? t("Create account") : t("Sign In")}
          </button>
        </form>

        <p className="text-center text-body-sm text-on-surface-variant">
          {registering ? t("Already have an account?") : t("Don't have an account?")}{" "}
          <Link href={registering ? "/login" : "/register"} className="rounded text-ai-accent hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ai-accent">
            {registering ? t("Sign In") : t("Create account")}
          </Link>
        </p>
      </section>
    </main>
  );
}

function GoogleButton({ enabled, label }: { enabled: boolean; label: string }) {
  const icon = <svg className="size-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
        <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
        <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
        <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
        <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14C6.23 6.91 8.88 4.75 12 4.75Z" />
      </svg>;
  const className = "inline-flex w-full items-center justify-center gap-3 rounded-lg border border-outline bg-surface px-4 py-3 text-label-lg text-on-surface transition-colors hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink disabled:cursor-not-allowed disabled:opacity-50";
  return enabled
    ? (
      // OAuth must begin with a full browser navigation to set the state cookie.
      // eslint-disable-next-line @next/next/no-html-link-for-pages
      <a href="/api/auth/oauth/google" className={className}>{icon}<span>{label}</span></a>
    )
    : <button disabled type="button" className={className}>{icon}<span>{label}</span></button>;
}

function oauthMessage(code: string) {
  if (code === "provider") return "OAuth provider is not configured.";
  if (code === "existing-account") return "This email already has an account. Sign in with your existing method first.";
  if (code === "unavailable") return "Authentication service is unavailable. Try again later.";
  return "Social sign in did not complete. Please try again.";
}
