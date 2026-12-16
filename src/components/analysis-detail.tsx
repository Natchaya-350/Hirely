"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Copy, Trash2 } from "lucide-react";
import { useLanguage } from "@/components/language-provider";
import type { ResumeAnalysisResult } from "@/lib/schemas";

type SavedAnalysis = {
  id: string;
  jobTitle: string | null;
  fileName: string;
  jobDescription: string;
  result: ResumeAnalysisResult;
  createdAt: string;
};

export default function AnalysisDetail({ id }: { id: string }) {
  const { language, t } = useLanguage();
  const router = useRouter();
  const [analysis, setAnalysis] = useState<SavedAnalysis>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState<number>();

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/analyses/" + encodeURIComponent(id), { signal: controller.signal })
      .then(async response => {
        const body = await response.json() as { analysis?: SavedAnalysis; error?: string };
        if (!response.ok || !body.analysis) throw new Error(body.error ?? "Could not load this analysis.");
        setAnalysis(body.analysis);
      })
      .catch(cause => {
        if (cause instanceof DOMException && cause.name === "AbortError") return;
        setError(t(cause instanceof Error ? cause.message : "Could not load this analysis."));
      });
    return () => controller.abort();
  }, [id, t]);

  async function removeAnalysis() {
    if (!window.confirm(t("Delete this analysis? This also deletes the stored resume text."))) return;
    setBusy(true);
    try {
      const response = await fetch("/api/analyses/" + encodeURIComponent(id), { method: "DELETE" });
      if (!response.ok) throw new Error("Could not delete this analysis.");
      router.push("/dashboard");
    } catch {
      setError(t("Could not delete this analysis."));
      setBusy(false);
    }
  }

  async function copy(text: string, index: number) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(index);
    } catch {
      setError(t("Copy failed"));
    }
  }

  if (!analysis) {
    return (
      <main className="flex-1 max-w-5xl w-full mx-auto p-6 md:p-8">
        <p role={error ? "alert" : "status"} className={error ? "text-error-outline" : "text-on-surface-variant"}>
          {error ? t(error) : t("Loading analysis...")}
        </p>
        {error && <Link href="/dashboard" className="mt-4 inline-flex items-center gap-2 text-ai-accent hover:underline"><ArrowLeft className="size-4" />{t("Back to history")}</Link>}
      </main>
    );
  }

  const result = analysis.result;
  const formattedDate = new Intl.DateTimeFormat(language === "th" ? "th-TH" : "en-US", {
    dateStyle: "medium",
  }).format(new Date(analysis.createdAt));

  return (
    <main className="flex-1 min-w-0 max-w-6xl w-full mx-auto p-4 md:p-8 flex flex-col gap-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-2">
          <Link href="/dashboard" className="inline-flex items-center gap-2 text-body-sm text-on-surface-variant hover:text-on-surface">
            <ArrowLeft className="size-4" aria-hidden />{t("Back to history")}
          </Link>
          <div>
            <h1 className="text-headline-md text-on-surface">{analysis.jobTitle ?? analysis.fileName}</h1>
            <p className="text-body-sm text-on-surface-variant">{analysis.fileName} · {t("Created")} {formattedDate}</p>
          </div>
        </div>
        <button type="button" onClick={removeAnalysis} disabled={busy} className="inline-flex items-center gap-2 rounded-lg border border-error-border bg-surface px-3 py-2 text-label-md text-on-error-container hover:bg-error-container disabled:opacity-60">
          <Trash2 className="size-4" aria-hidden />{t("Delete analysis")}
        </button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-5 bg-surface border border-outline rounded-xl p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-title-md text-on-surface">{t("Overall Compatibility")}</h2>
            <span className="rounded-full bg-primary-container px-3 py-1 text-label-sm text-on-primary-container">{result.score} / 100</span>
          </div>
          <p className="text-body-md text-on-surface-variant">{result.summary}</p>
        </section>

        <section className="lg:col-span-7 bg-surface border border-outline rounded-xl p-6 flex flex-col gap-5">
          <h2 className="text-title-md text-on-surface">{t("Keyword Gap Analysis")}</h2>
          <div>
            <h3 className="mb-2 text-label-md text-on-surface">{t("Matched Skills")}</h3>
            <div className="flex flex-wrap gap-2">
              {result.matchedKeywords.map(keyword => <span key={keyword} className="rounded-full border border-primary-border bg-primary-container px-3 py-1 text-label-sm text-on-primary-container">{keyword}</span>)}
              {result.matchedKeywords.length === 0 && <span className="text-body-sm text-on-surface-muted">—</span>}
            </div>
          </div>
          <div className="border-t border-outline pt-4">
            <h3 className="mb-2 text-label-md text-on-surface-variant">{t("Missing Keywords")}</h3>
            <div className="flex flex-wrap gap-2">
              {result.missingKeywords.map(keyword => <span key={keyword} className="rounded-full border border-dashed border-outline-strong px-3 py-1 text-label-sm text-on-surface-variant">{keyword}</span>)}
              {result.missingKeywords.length === 0 && <span className="text-body-sm text-on-surface-muted">—</span>}
            </div>
          </div>
        </section>
      </div>

      <section className="bg-surface border border-outline rounded-xl p-6 flex flex-col gap-5">
        <header>
          <h2 className="text-title-md text-on-surface">{t("Rewritten bullet points")}</h2>
          <p className="mt-1 text-body-sm text-on-surface-variant">{t("This browser can only access analyses created here.")}</p>
        </header>
        {result.rewrites.length === 0
          ? <p className="text-body-sm text-on-surface-muted">—</p>
          : result.rewrites.map((rewrite, index) => (
            <div key={index} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <article className="rounded-lg border border-outline bg-surface-subtle p-4">
                <h3 className="mb-2 text-label-sm text-on-surface-variant">{t("Before")}</h3>
                <p className="text-body-sm text-on-surface">{rewrite.before}</p>
              </article>
              <article className="rounded-lg border border-primary-border p-4">
                <div className="mb-2 flex items-center justify-between gap-3">
                  <h3 className="text-label-sm text-on-primary-container">{t("After")}</h3>
                  <button type="button" onClick={() => copy(rewrite.after, index)} className="inline-flex items-center gap-1 rounded-md bg-surface-subtle px-2 py-1 text-label-sm hover:bg-outline">
                    <Copy className="size-3.5" aria-hidden />{copied === index ? t("Copied!") : t("Copy")}
                  </button>
                </div>
                <p className="text-body-sm text-on-surface">{rewrite.after}</p>
              </article>
            </div>
          ))}
        {error && <p role="alert" className="text-body-sm text-error-outline">{t(error)}</p>}
      </section>
    </main>
  );
}
