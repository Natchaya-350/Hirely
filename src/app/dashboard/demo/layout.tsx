"use client";

import { useLanguage } from "@/components/language-provider";
import { usePathname } from "next/navigation";
import Link from "next/link";

export default function EvaluationLayout({ children }: { children: React.ReactNode }) {
  const { t } = useLanguage();
  const interview = usePathname().endsWith("/interview");
  const tabStyle = (active: boolean) =>
    "px-2 sm:px-4 py-1 rounded-[6px] text-label-md transition-colors " +
    (active ? "bg-surface text-on-surface shadow-sm" : "text-on-surface-variant hover:text-on-surface");
  return (
    <div className="flex-1 flex flex-col min-w-0">
      <header className="bg-surface border-b border-outline px-6 py-4 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-headline-sm text-on-surface">{t("Front-end Developer Intern")}</h1>
            <span className="font-mono text-mono-sm px-2 py-1 rounded-[8px] bg-surface-subtle text-on-surface-variant border border-outline">{t("Resume_Frontend_2026.pdf")}</span>
          </div>
        </div>
        <div>
          <div role="navigation" aria-label={t("Evaluation views")} className="inline-flex items-center p-1 rounded-[8px] bg-surface-subtle border border-outline gap-1">
            <Link href="/dashboard/demo" aria-current={!interview ? "page" : undefined} className={tabStyle(!interview)}>
              <span>{t("1. Resume Insights")}</span>
            </Link>
            <Link href="/dashboard/demo/interview" aria-current={interview ? "page" : undefined} className={tabStyle(interview)}>
              <span>{t("2. AI Mock Interview")}</span>
            </Link>
          </div>
        </div>
      </header>
      {children}
    </div>
  );
}
