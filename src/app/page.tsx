"use client";

import { LanguageToggle, useLanguage } from "@/components/language-provider";
import Link from "next/link";
import { Sparkles, CircleCheck, CircleX, ListChecks, FilePenLine, AudioLines } from "lucide-react";

export default function Home() {
  const { t } = useLanguage();
  return (
    <div className="min-h-screen flex flex-col">
    <header className="sticky top-0 z-30 border-b border-outline/80 bg-surface/90 shadow-sm backdrop-blur-xl">
      <div className="grid w-full grid-cols-[1fr_auto] items-center gap-x-3 gap-y-3 px-4 py-3 sm:px-6 md:min-h-20 md:grid-cols-[1fr_auto_1fr] md:gap-x-6 md:py-3 lg:px-10 xl:px-16 2xl:px-24">
        <Link href="/" className="inline-flex w-fit items-center gap-2.5 rounded-[8px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink md:col-start-1 md:row-start-1">
          <span className="flex size-9 items-center justify-center rounded-xl bg-ink text-on-primary shadow-sm">
            <Sparkles className="size-5" aria-hidden />
          </span>
          <span className="text-title-md font-bold tracking-tight text-on-surface">{t("Hirely")}</span>
        </Link>
        <nav aria-label={t("Primary")} className="col-span-2 row-start-2 flex w-full items-center justify-between border-t border-outline/70 pt-3 md:col-span-1 md:col-start-2 md:row-start-1 md:w-auto md:justify-center md:gap-8 md:border-0 md:pt-0">
          <div className="flex items-center gap-4 sm:gap-6 md:gap-8">
            <a href="#features" className="rounded-md py-1 text-label-md text-on-surface-variant transition-colors hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink">{t("Features")}</a>
            <a href="#how-it-works" className="rounded-md py-1 text-label-md text-on-surface-variant transition-colors hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink">{t("How it Works")}</a>
          </div>
          <div className="md:hidden">
            <LanguageToggle />
          </div>
        </nav>
        <div className="col-start-2 row-start-1 flex items-center justify-self-end gap-1.5 sm:gap-2 md:col-start-3 md:row-start-1 md:gap-2.5">
          <div className="hidden md:block">
            <LanguageToggle />
          </div>
          <Link href="/dashboard" className="inline-flex items-center justify-center rounded-[8px] px-2.5 py-2 text-label-md text-on-surface-variant transition-colors hover:bg-surface-subtle hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink sm:px-3 md:px-4 md:text-label-lg">
            <span>{t("Try Demo")}</span>
          </Link>
          <Link href="/login" className="inline-flex items-center justify-center rounded-[8px] bg-ink px-2.5 py-2 text-label-md text-on-primary shadow-sm transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 sm:px-3 md:px-4 md:text-label-lg">
            <span>{t("Sign In")}</span>
          </Link>
        </div>
      </div>
    </header>
    <main className="flex-1">
      <section className="pt-16 pb-12 px-6">
        <div className="max-w-4xl mx-auto text-center flex flex-col items-center gap-6">
          <h1 className="text-display-lg-mobile md:text-display-lg text-on-surface text-balance max-w-3xl">{t("Get Hired Faster with AI Resume Insights &amp; Mock Interviews")}</h1>
          <p className="text-body-lg text-on-surface-variant text-pretty max-w-2xl">{t("Benchmark your resume against any job description in seconds, rewrite weak bullet points with measurable impact, and rehearse live technical interviews tailored to your background.")}</p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link href="/dashboard" className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-[8px] bg-ai-accent hover:opacity-95 text-on-ai-accent text-label-lg shadow-sm transition-opacity duration-120 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ai-accent focus-visible:ring-offset-2">
              <Sparkles className="size-[1em] shrink-0 text-title-md" aria-hidden />
              <span>{t("Analyze My Resume")}</span>
            </Link>
            <Link href="/dashboard/demo" className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-[8px] bg-surface hover:bg-surface-subtle text-on-surface border border-outline text-label-lg transition-colors duration-120 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2">
              <span>{t("Try Sample Resume")}</span>
            </Link>
          </div>
        </div>
        <div className="max-w-5xl mx-auto mt-12">
          <div className="bg-surface border border-outline rounded-[12px] shadow-lg overflow-hidden">
            <div className="px-4 py-3 bg-surface-subtle border-b border-outline flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-outline-strong"></span>
                <span className="w-2.5 h-2.5 rounded-full bg-outline-strong"></span>
                <span className="w-2.5 h-2.5 rounded-full bg-outline-strong"></span>
              </div>
              <span className="mx-3 truncate font-mono text-mono-sm text-on-surface-variant">{t("app.hirely.ai/dashboard/frontend-intern")}</span>
              <span className="shrink-0 text-label-sm px-2 py-1 rounded-full bg-surface text-on-surface border border-outline">{t("Live Preview")}</span>
            </div>
            <div className="p-6 md:p-8 grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch bg-canvas">
              <div className="md:col-span-4 bg-surface border border-primary-border rounded-[12px] p-6 flex flex-col justify-between gap-4">
                <div className="flex items-center justify-between">
                  <span className="text-label-md text-on-surface-muted">{t("ATS Match Score")}</span>
                  <span className="text-label-sm px-2 py-1 rounded-full bg-primary-container text-on-primary-container border border-primary-border">{t("Strong Fit")}</span>
                </div>
                <div className="flex items-center gap-4">
                  <div className="relative w-20 h-20 flex items-center justify-center shrink-0 rounded-full bg-primary-container/60">
                    <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80" aria-hidden="true">
                      <circle cx="40" cy="40" r="34" fill="none" stroke="#D1FAE5" strokeWidth="7"></circle>
                      <circle cx="40" cy="40" r="34" fill="none" stroke="#047857" strokeWidth="8" strokeLinecap="round" strokeDasharray="213.6" strokeDashoffset="34.2"></circle>
                    </svg>
                    <span className="absolute text-headline-md text-ai-accent tabular-nums">{t("84")}</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-title-md text-on-surface">{t("84 / 100")}</span>
                    <p className="text-body-sm text-on-surface-variant">{t("Ready for Senior Front-end screen")}</p>
                  </div>
                </div>
              </div>
              <div className="md:col-span-8 bg-surface border border-outline rounded-[12px] p-6 flex flex-col justify-between gap-4">
                <div className="flex items-center justify-between">
                  <span className="text-title-md text-on-surface">{t("Keyword Gap Analysis")}</span>
                  <span className="text-label-sm text-on-surface-muted tabular-nums">{t("14 matched · 4 missing")}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-surface-subtle text-on-surface border border-outline text-label-sm">
                    <CircleCheck className="size-[1em] shrink-0 text-label-md" aria-hidden />{t("TypeScript")}
                  </span>
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-surface-subtle text-on-surface border border-outline text-label-sm">
                    <CircleCheck className="size-[1em] shrink-0 text-label-md" aria-hidden />{t("React 19")}
                  </span>
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-surface-subtle text-on-surface border border-outline text-label-sm">
                    <CircleCheck className="size-[1em] shrink-0 text-label-md" aria-hidden />{t("Tailwind CSS")}
                  </span>
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-surface-subtle text-on-surface border border-outline text-label-sm">
                    <CircleCheck className="size-[1em] shrink-0 text-label-md" aria-hidden />{t("Next.js App Router")}
                  </span>
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-surface text-on-surface-variant border border-dashed border-outline-strong text-label-sm">
                    <CircleX className="size-[1em] shrink-0 text-label-md" aria-hidden />{t("GraphQL")}
                  </span>
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-surface text-on-surface-variant border border-dashed border-outline-strong text-label-sm">
                    <CircleX className="size-[1em] shrink-0 text-label-md" aria-hidden />{t("Playwright E2E")}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section id="how-it-works" className="scroll-mt-16 py-16 px-6 border-t border-outline bg-canvas">
        <div className="max-w-6xl mx-auto">
          <div className="max-w-2xl mb-12">
            <h2 className="text-headline-lg-mobile md:text-headline-lg text-on-surface mb-2">{t("How it works")}</h2>
            <p className="text-body-md text-on-surface-variant">{t("From raw PDF to interview-ready in three focused steps.")}</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            <article className="h-full bg-surface border border-outline rounded-[12px] p-6 flex flex-col gap-3">
              <span className="font-mono text-mono-sm text-ink tabular-nums">{t("01")}</span>
              <h3 className="text-title-md text-on-surface">{t("Upload PDF &amp; JD")}</h3>
              <p className="text-body-md text-on-surface-variant">{t("Drop your current resume PDF and paste the target job description to establish an exact role benchmark.")}</p>
            </article>
            <article className="h-full bg-surface border border-outline rounded-[12px] p-6 flex flex-col gap-3">
              <span className="font-mono text-mono-sm text-ink tabular-nums">{t("02")}</span>
              <h3 className="text-title-md text-on-surface">{t("Get Match Score &amp; Rewrites")}</h3>
              <p className="text-body-md text-on-surface-variant">{t("Inspect missing ATS keywords and copy quantified, recruiter-ready bullet rewrites in one click.")}</p>
            </article>
            <article className="h-full bg-surface border border-outline rounded-[12px] p-6 flex flex-col gap-3">
              <span className="font-mono text-mono-sm text-ink tabular-nums">{t("03")}</span>
              <h3 className="text-title-md text-on-surface">{t("Practice Live Mock Interview")}</h3>
              <p className="text-body-md text-on-surface-variant">{t("Answer tailored technical questions by voice or text with an AI interviewer grounded in your actual projects.")}</p>
            </article>
          </div>
        </div>
      </section>
      <section id="features" className="scroll-mt-16 py-16 px-6 border-t border-outline bg-canvas">
        <div className="max-w-6xl mx-auto">
          <div className="max-w-2xl mb-12">
            <h2 className="text-headline-lg-mobile md:text-headline-lg text-on-surface mb-2">{t("Built for high-signal job searches")}</h2>
            <p className="text-body-md text-on-surface-variant">{t("Every tool is calibrated to help you pass automated screens and technical loops.")}</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            <article className="h-full bg-surface border border-outline rounded-[12px] p-6 flex flex-col gap-4">
              <div className="w-10 h-10 rounded-[8px] bg-primary-container text-ink flex items-center justify-center">
                <ListChecks className="size-[1em] shrink-0 text-title-md" aria-hidden />
              </div>
              <div className="flex flex-col gap-1">
                <h3 className="text-title-md text-on-surface">{t("ATS Keyword Matching")}</h3>
                <p className="text-body-md text-on-surface-variant">{t("Side-by-side skill extraction highlights matched competencies in emerald and critical gaps in rose.")}</p>
              </div>
            </article>
            <article className="h-full bg-surface border border-outline rounded-[12px] p-6 flex flex-col gap-4">
              <div className="w-10 h-10 rounded-[8px] bg-primary-container text-ink flex items-center justify-center">
                <FilePenLine className="size-[1em] shrink-0 text-title-md" aria-hidden />
              </div>
              <div className="flex flex-col gap-1">
                <h3 className="text-title-md text-on-surface">{t("Impact Bullet Rewriter")}</h3>
                <p className="text-body-md text-on-surface-variant">{t("Transform passive task descriptions into outcome-driven engineering bullets with concrete metrics.")}</p>
              </div>
            </article>
            <article className="h-full bg-surface border border-outline rounded-[12px] p-6 flex flex-col gap-4">
              <div className="w-10 h-10 rounded-[8px] bg-primary-container text-ink flex items-center justify-center">
                <AudioLines className="size-[1em] shrink-0 text-title-md" aria-hidden />
              </div>
              <div className="flex flex-col gap-1">
                <h3 className="text-title-md text-on-surface">{t("Voice-Enabled AI Interviewer")}</h3>
                <p className="text-body-md text-on-surface-variant">{t("Practice realistic follow-up probes on your architecture choices with instant voice-to-text transcription.")}</p>
              </div>
            </article>
          </div>
        </div>
      </section>
    </main>
    <footer className="bg-surface border-t border-outline py-8 px-6">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <span className="text-label-md text-on-surface">{t("Hirely")}</span>
          <span className="text-body-sm text-on-surface-muted">{t("© 2026 Hirely Inc.")}</span>
        </div>
        <div className="flex items-center gap-6">
          <span className="text-body-sm text-on-surface-variant hover:text-on-surface">{t("Privacy")}</span>
          <span className="text-body-sm text-on-surface-variant hover:text-on-surface">{t("Terms")}</span>
        </div>
      </div>
    </footer>
  </div>
  );
}
