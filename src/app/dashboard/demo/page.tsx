"use client";

import { useLanguage } from "@/components/language-provider";
import { useState } from "react";

import { CircleCheck, CircleX, Copy } from "lucide-react";

const bullets = [
  "Architected a modular React & TypeScript component library documented in Storybook, reducing UI regression bugs by 38% across 4 product squads.",
  "Optimized Next.js code-splitting and image delivery, cutting Largest Contentful Paint (LCP) from 3.4s to 1.2s and lifting Core Web Vitals to 98/100.",
];

export default function ResumeInsights() {
  const { t } = useLanguage();
  const [feedback, setFeedback] = useState<{ index: number; label: string }>();
  async function copy(index: number) {
    try {
      await navigator.clipboard.writeText(t(bullets[index]));
      setFeedback({ index, label: "Copied!" });
    } catch {
      setFeedback({ index, label: "Copy failed" });
    }
  }
  return (
    <main className="flex-1 p-6 md:p-8 max-w-6xl w-full mx-auto flex flex-col gap-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <article className="lg:col-span-5 h-full bg-surface border border-outline rounded-[12px] p-6 shadow-sm flex flex-col justify-between gap-6">
            <header className="flex items-center justify-between gap-2">
              <h2 className="text-title-md text-on-surface">{t("Overall Compatibility")}</h2>
              <span className="text-label-sm px-2 py-1 rounded-full bg-surface-subtle text-on-surface border border-outline">{t("Strong Match")}</span>
            </header>
            <div className="flex flex-col sm:flex-row items-center gap-6">
              <div className="relative w-32 h-32 flex items-center justify-center shrink-0 rounded-full bg-primary-container/60">
                <svg className="w-32 h-32 -rotate-90" viewBox="0 0 120 120" aria-hidden="true">
                  <circle cx="60" cy="60" r="50" fill="none" stroke="#D1FAE5" strokeWidth="10"></circle>
                  <circle cx="60" cy="60" r="50" fill="none" stroke="#047857" strokeWidth="11" strokeLinecap="round" strokeDasharray="314.16" strokeDashoffset="50.27"></circle>
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-headline-lg text-ai-accent tabular-nums">{t("84")}</span>
                  <span className="text-label-sm text-on-surface-variant">{t("/ 100")}</span>
                </div>
              </div>
              <div className="flex flex-col gap-1 text-center sm:text-left">
                <h3 className="text-title-md text-on-surface">{t("84 / 100 Match Score")}</h3>
                <p className="text-body-sm text-on-surface-variant text-pretty">{t("Strong React, TypeScript, and UI engineering alignment. Adding GraphQL exposure and quantified performance metrics will push your profile above 92%.")}</p>
              </div>
            </div>
          </article>
          <article className="lg:col-span-7 h-full bg-surface border border-outline rounded-[12px] p-6 shadow-sm flex flex-col gap-4">
            <header className="flex items-center justify-between gap-2">
              <h2 className="text-title-md text-on-surface">{t("Keyword Gap Analysis")}</h2>
              <span className="text-label-sm text-on-surface-muted tabular-nums">{t("12 Matched · 4 Missing")}</span>
            </header>
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <span className="text-label-sm text-on-surface">{t("Matched Skills")}</span>
                <div className="flex flex-wrap gap-2">
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-surface-subtle text-on-surface border border-outline text-label-sm">
                    <CircleCheck className="size-[1em] shrink-0 text-label-md" aria-hidden />
                    <span>{t("React 19")}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-surface-subtle text-on-surface border border-outline text-label-sm">
                    <CircleCheck className="size-[1em] shrink-0 text-label-md" aria-hidden />
                    <span>{t("TypeScript")}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-surface-subtle text-on-surface border border-outline text-label-sm">
                    <CircleCheck className="size-[1em] shrink-0 text-label-md" aria-hidden />
                    <span>{t("Next.js")}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-surface-subtle text-on-surface border border-outline text-label-sm">
                    <CircleCheck className="size-[1em] shrink-0 text-label-md" aria-hidden />
                    <span>{t("Tailwind CSS")}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-surface-subtle text-on-surface border border-outline text-label-sm">
                    <CircleCheck className="size-[1em] shrink-0 text-label-md" aria-hidden />
                    <span>{t("REST APIs")}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-surface-subtle text-on-surface border border-outline text-label-sm">
                    <CircleCheck className="size-[1em] shrink-0 text-label-md" aria-hidden />
                    <span>{t("Git &amp; CI/CD")}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-surface-subtle text-on-surface border border-outline text-label-sm">
                    <CircleCheck className="size-[1em] shrink-0 text-label-md" aria-hidden />
                    <span>{t("WCAG Accessibility")}</span>
                  </span>
                </div>
              </div>
              <div className="flex flex-col gap-2 pt-2 border-t border-outline">
                <span className="text-label-sm text-on-surface-variant">{t("Missing Keywords")}</span>
                <div className="flex flex-wrap gap-2">
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-surface text-on-surface-variant border border-dashed border-outline-strong text-label-sm">
                    <CircleX className="size-[1em] shrink-0 text-label-md" aria-hidden />
                    <span>{t("GraphQL")}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-surface text-on-surface-variant border border-dashed border-outline-strong text-label-sm">
                    <CircleX className="size-[1em] shrink-0 text-label-md" aria-hidden />
                    <span>{t("Playwright E2E")}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-surface text-on-surface-variant border border-dashed border-outline-strong text-label-sm">
                    <CircleX className="size-[1em] shrink-0 text-label-md" aria-hidden />
                    <span>{t("Core Web Vitals")}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-surface text-on-surface-variant border border-dashed border-outline-strong text-label-sm">
                    <CircleX className="size-[1em] shrink-0 text-label-md" aria-hidden />
                    <span>{t("Storybook")}</span>
                  </span>
                </div>
              </div>
            </div>
          </article>
        </div>
        <section className="bg-surface border border-outline rounded-[12px] p-6 shadow-sm flex flex-col gap-6">
          <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex flex-col gap-1">
              <h2 className="text-title-md text-on-surface">{t("AI Bullet-Point Rewriter")}</h2>
              <p className="text-body-sm text-on-surface-variant">{t("High-impact rewrites calibrated to the job description&#39;s engineering metrics.")}</p>
            </div>
            <span className="text-label-sm px-3 py-1 rounded-full bg-surface-subtle text-on-surface border border-outline self-start sm:self-auto">{t("2 Suggested Upgrades")}</span>
          </header>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
            <article className="bg-surface-subtle border border-outline rounded-[12px] p-4 flex flex-col gap-2">
              <span className="text-label-sm text-on-surface-variant uppercase">{t("Original")}</span>
              <p className="text-body-md text-on-surface-variant">{t("Built reusable React components for the internal dashboard and fixed styling issues across pages.")}</p>
            </article>
            <article className="bg-surface border border-outline-strong rounded-[12px] p-4 flex flex-col justify-between gap-4">
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-label-sm text-on-surface uppercase">{t("AI Improved")}</span>
                  <button type="button" onClick={() => copy(0)} className="inline-flex items-center gap-1 px-2 py-1 rounded-[8px] bg-surface-subtle text-on-surface border border-outline hover:bg-outline text-label-sm transition-colors duration-120">
                    <Copy className="size-4" aria-hidden />
                    <span aria-live="polite">{feedback?.index === 0 ? feedback.label : "Copy"}</span>
                  </button>
                </div>
                <p className="text-body-md text-on-surface">{t(bullets[0])}</p>
              </div>
            </article>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
            <article className="bg-surface-subtle border border-outline rounded-[12px] p-4 flex flex-col gap-2">
              <span className="text-label-sm text-on-surface-variant uppercase">{t("Original")}</span>
              <p className="text-body-md text-on-surface-variant">{t("Helped improve page loading speed on the customer portal using Next.js.")}</p>
            </article>
            <article className="bg-surface border border-outline-strong rounded-[12px] p-4 flex flex-col justify-between gap-4">
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-label-sm text-on-surface uppercase">{t("AI Improved")}</span>
                  <button type="button" onClick={() => copy(1)} className="inline-flex items-center gap-1 px-2 py-1 rounded-[8px] bg-surface-subtle text-on-surface border border-outline hover:bg-outline text-label-sm transition-colors duration-120">
                    <Copy className="size-4" aria-hidden />
                    <span aria-live="polite">{feedback?.index === 1 ? feedback.label : "Copy"}</span>
                  </button>
                </div>
                <p className="text-body-md text-on-surface">{t(bullets[1])}</p>
              </div>
            </article>
          </div>
        </section>
      </main>
  );
}
