"use client";

import { useEffect, useState } from "react";
import { LanguageToggle, useLanguage } from "@/components/language-provider";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { LogOut, Plus } from "lucide-react";
import { HirelyMark } from "@/components/hirely-mark";

type AnalysisListItem = { id: string; title: string; score: number };
type WorkspaceUser = { id: string; email: string; name: string | null };

export default function WorkspaceLayout({
  children,
  user,
}: {
  children: React.ReactNode;
  user: WorkspaceUser | null;
}) {
  const { t } = useLanguage();
  const pathname = usePathname();
  const router = useRouter();
  const [analyses, setAnalyses] = useState<AnalysisListItem[]>([]);
  const [historyError, setHistoryError] = useState("");
  const [signOutError, setSignOutError] = useState("");

  useEffect(() => {
    if (!user) return;
    const controller = new AbortController();
    fetch("/api/analyses", { signal: controller.signal })
      .then(async response => {
        const body = await response.json() as { analyses?: AnalysisListItem[]; error?: string };
        if (response.status === 401) {
          router.replace("/login");
          return;
        }
        if (!response.ok || !body.analyses) throw new Error(body.error ?? "Could not load analysis history.");
        setAnalyses(body.analyses);
      })
      .catch(cause => {
        if (cause instanceof DOMException && cause.name === "AbortError") return;
        setHistoryError(cause instanceof Error ? cause.message : "Could not load analysis history.");
      });
    return () => controller.abort();
  }, [router, user]);

  async function signOut() {
    setSignOutError("");
    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      if (!response.ok) throw new Error();
      router.replace("/login");
      router.refresh();
    } catch {
      setSignOutError(t("Sign out failed"));
    }
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      <aside className="w-full md:w-[240px] min-w-0 shrink-0 bg-surface border-b md:border-b-0 md:border-r border-outline p-4 flex flex-col justify-between gap-6 md:min-h-screen">
        <div className="flex flex-col gap-6">
          <Link href="/" className="inline-flex items-center gap-2 px-1 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink rounded-[8px]">
            <div className="w-7 h-7 rounded-[8px] bg-ink flex items-center justify-center text-on-primary">
              <HirelyMark className="size-4" />
            </div>
            <span className="text-title-md text-on-surface tracking-tight">{t("Hirely")}</span>
          </Link>
          <LanguageToggle />
          {user ? (
            <Link href="/dashboard" className="w-full inline-flex items-center justify-center gap-1 px-3 py-2 rounded-[8px] bg-ink hover:bg-primary-hover text-on-primary text-label-lg transition-colors duration-120 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2">
              <Plus className="size-[1em] shrink-0 text-title-md" aria-hidden />
              <span>{t("New Analysis")}</span>
            </Link>
          ) : (
            <Link href="/login" className="w-full inline-flex items-center justify-center px-3 py-2 rounded-[8px] bg-ink text-on-primary text-label-lg hover:bg-primary-hover">
              {t("Sign In")}
            </Link>
          )}
          <nav aria-label={t("Past evaluations")} className="flex flex-col gap-1">
            <span className="text-label-sm text-on-surface-muted px-2 pb-1">{t("Recent Evaluations")}</span>
            {!user
              ? <p className="px-2 text-body-sm text-on-surface-muted">{t("Sign in to save your analyses.")}</p>
              : historyError
                ? <p role="status" className="px-2 text-body-sm text-error-outline">{t(historyError)}</p>
                : analyses.length === 0
                  ? <p className="px-2 text-body-sm text-on-surface-muted">{t("No saved analyses yet.")}</p>
                  : analyses.map(analysis => (
                    <Link
                      key={analysis.id}
                      href={"/dashboard/" + analysis.id}
                      aria-current={pathname === "/dashboard/" + analysis.id ? "page" : undefined}
                      className={"flex items-center justify-between gap-2 rounded-[8px] px-2 py-2 " + (pathname === "/dashboard/" + analysis.id ? "bg-primary-container" : "hover:bg-surface-subtle")}
                    >
                      <span className="text-label-md text-on-surface truncate">{analysis.title}</span>
                      <span className="text-label-sm px-2 py-1 rounded-full bg-surface text-ink tabular-nums shrink-0">{analysis.score}%</span>
                    </Link>
                  ))}
          </nav>
        </div>
        <div className="pt-4 border-t border-outline flex items-center justify-between gap-2 px-1">
          <div className="flex min-w-0 items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center text-label-sm shrink-0">
              {user ? (user.name ?? user.email).slice(0, 1).toUpperCase() : "H"}
            </div>
            <div className="flex min-w-0 flex-col">
              <span className="text-label-md text-on-surface truncate">{user?.name ?? user?.email ?? t("Sample workspace")}</span>
              <span className="text-body-sm text-on-surface-muted truncate">{user?.email ?? t("Public sample")}</span>
              {signOutError && <span role="alert" className="text-body-sm text-error-outline">{signOutError}</span>}
            </div>
          </div>
          {user && (
            <button type="button" onClick={signOut} aria-label={t("Sign out")} title={t("Sign out")} className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-on-surface-variant hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink">
              <LogOut className="size-4" aria-hidden />
            </button>
          )}
        </div>
      </aside>
      {children}
    </div>
  );
}
