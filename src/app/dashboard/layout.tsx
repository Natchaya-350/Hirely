"use client";

import { useEffect, useState } from "react";
import { LanguageToggle, useLanguage } from "@/components/language-provider";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { Plus } from "lucide-react";

type AnalysisListItem = { id: string; title: string; score: number };

export default function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  const { t } = useLanguage();
  const pathname = usePathname();
  const [analyses, setAnalyses] = useState<AnalysisListItem[]>([]);
  const [historyError, setHistoryError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/analyses", { signal: controller.signal })
      .then(async response => {
        const body = await response.json() as { analyses?: AnalysisListItem[]; error?: string };
        if (!response.ok || !body.analyses) throw new Error(body.error ?? "Could not load analysis history.");
        setAnalyses(body.analyses);
      })
      .catch(cause => {
        if (cause instanceof DOMException && cause.name === "AbortError") return;
        setHistoryError(cause instanceof Error ? cause.message : "Could not load analysis history.");
      });
    return () => controller.abort();
  }, []);

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      <aside className="w-full md:w-[240px] min-w-0 shrink-0 bg-surface border-b md:border-b-0 md:border-r border-outline p-4 flex flex-col justify-between gap-6 md:min-h-screen">
        <div className="flex flex-col gap-6">
          <Link href="/" className="inline-flex items-center gap-2 px-1 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink rounded-[8px]">
            <div className="w-7 h-7 rounded-[8px] bg-ink flex items-center justify-center text-on-primary">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 2L15 8.5L22 9.3L17 14L18.2 21L12 17.8L5.8 21L7 14L2 9.3L9 8.5L12 2Z"></path>
              </svg>
            </div>
            <span className="text-title-md text-on-surface tracking-tight">{t("Hirely")}</span>
          </Link>
          <LanguageToggle />
          <Link href="/dashboard" className="w-full inline-flex items-center justify-center gap-1 px-3 py-2 rounded-[8px] bg-ink hover:bg-primary-hover text-on-primary text-label-lg transition-colors duration-120 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2">
            <Plus className="size-[1em] shrink-0 text-title-md" aria-hidden />
            <span>{t("New Analysis")}</span>
          </Link>
          <nav aria-label={t("Past evaluations")} className="flex flex-col gap-1">
            <span className="text-label-sm text-on-surface-muted px-2 pb-1">{t("Recent Evaluations")}</span>
            {historyError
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
        <div className="pt-4 border-t border-outline flex items-center gap-2 px-1">
          <div className="w-8 h-8 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center text-label-sm shrink-0">G</div>
          <div className="flex flex-col min-w-0">
            <span className="text-label-md text-on-surface truncate">{t("Guest session")}</span>
            <span className="text-body-sm text-on-surface-muted truncate">{t("This browser only")}</span>
          </div>
        </div>
      </aside>
      {children}
    </div>
  );
}
