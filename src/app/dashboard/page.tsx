"use client";

import { useRef, useState, type FormEvent } from "react";
import { useLanguage } from "@/components/language-provider";
import { useRouter } from "next/navigation";
import { pdfFileSchema } from "@/lib/schemas";
import { Sparkles, FileText, FileUp } from "lucide-react";

export default function UploadWorkspace() {
  const { language, t } = useLanguage();
  const router = useRouter();
  const picker = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File>();
  const [jobTitle, setJobTitle] = useState("Senior Front-end Developer");
  const [jobDescription, setJobDescription] = useState("We are looking for a Senior Front-end Developer to architect responsive, accessible web applications in React 19, TypeScript, and Next.js. You will collaborate with design systems engineers, optimize Core Web Vitals, build GraphQL data layers, and maintain automated Playwright end-to-end test suites.");
  const [error, setError] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [consented, setConsented] = useState(false);

  async function analyze(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!file) {
      setError(t("Choose a resume PDF to start."));
      return;
    }
    if (!consented) {
      setError(t("Please agree before starting the analysis."));
      return;
    }

    const form = new FormData();
    form.set("resume", file);
    form.set("jobTitle", jobTitle);
    form.set("jobDescription", jobDescription);
    form.set("language", language);
    setAnalyzing(true);
    try {
      const response = await fetch("/api/analyze", { method: "POST", body: form });
      const body = await response.json() as { id?: string; error?: string };
      if (!response.ok || !body.id) {
        throw new Error(body.error ?? "Upload could not be completed.");
      }
      router.push("/dashboard/" + body.id);
    } catch (cause) {
      setError(t(cause instanceof Error ? cause.message : "Upload could not be completed."));
      setAnalyzing(false);
    }
  }

  return (
    <main className="flex-1 min-w-0 px-3 sm:px-6 py-8 md:py-12 flex items-start justify-center">
      <form onSubmit={analyze} className="w-full max-w-[720px] bg-surface border border-outline rounded-[12px] p-6 md:p-8 shadow-sm flex flex-col gap-6" aria-busy={analyzing}>
        <header className="flex flex-col gap-1">
          <h1 className="text-headline-md text-on-surface">{t("Start New Resume Analysis")}</h1>
          <p className="text-body-sm text-on-surface-variant">{t("Upload your resume PDF and paste the target job description to calculate your ATS match score and unlock tailored mock interviews.")}</p>
        </header>
        <div className="flex flex-col gap-1">
          <span className="text-label-md text-on-surface">{t("Resume PDF")}</span>
          <div className="border-2 border-dashed border-primary-border bg-primary-container/30 rounded-[12px] p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-[8px] bg-surface border border-outline flex items-center justify-center text-ink shrink-0">
                <FileText className="size-[1em] shrink-0 text-title-md" aria-hidden />
              </div>
              <div className="flex flex-col gap-1 min-w-0">
                <span className="text-label-lg break-all text-on-surface">{file?.name ?? t("No file selected")}</span>
                <span className="text-body-sm text-on-success-container">
                  {file ? t("Selected") + " · " + Math.ceil(file.size / 1024) + " KB" : t("Choose a resume PDF to start.")}
                </span>
              </div>
            </div>
            <input
              ref={picker}
              hidden
              type="file"
              accept=".pdf,application/pdf"
              onChange={event => {
                const selected = event.target.files?.[0];
                if (selected && !pdfFileSchema.safeParse(selected).success) {
                  setFile(undefined);
                  setError(t("Choose a valid PDF up to 5 MiB."));
                } else if (selected) {
                  setFile(selected);
                  setError("");
                }
                event.target.value = "";
              }}
            />
            <button onClick={() => picker.current?.click()} type="button" disabled={analyzing} className="inline-flex items-center gap-1 px-3 py-2 rounded-[8px] bg-surface border border-outline hover:bg-surface-subtle text-on-surface-variant text-label-md transition-colors duration-120 disabled:opacity-60">
              <FileUp className="size-[1em] shrink-0 text-body-md" aria-hidden />
              <span>{t("Replace PDF")}</span>
            </button>
          </div>
        </div>
        <label className="flex flex-col gap-1">
          <span className="text-label-md text-on-surface">{t("Target Job Title")}</span>
          <input value={jobTitle} onChange={event => setJobTitle(event.target.value)} type="text" maxLength={160} placeholder={t("e.g. Senior Front-end Developer")} className="w-full px-3 py-2 rounded-[8px] bg-surface border border-outline text-body-md text-on-surface placeholder:text-on-surface-muted focus:border-ink focus:ring-2 focus:ring-primary-container focus:outline-none transition-colors duration-120" />
        </label>
        <label className="flex flex-col gap-1">
          <div className="flex items-center justify-between gap-3">
            <span className="text-label-md text-on-surface">{t("Job Description (JD)")}</span>
            <span className="text-body-sm text-on-surface-muted">{t("Paste full responsibilities &amp; qualifications")}</span>
          </div>
          <textarea value={jobDescription} onChange={event => setJobDescription(event.target.value)} minLength={50} maxLength={20_000} rows={6} placeholder={t("Paste the job description here...")} className="w-full px-3 py-3 rounded-[8px] bg-surface border border-outline text-body-md text-on-surface placeholder:text-on-surface-muted focus:border-ink focus:ring-2 focus:ring-primary-container focus:outline-none transition-colors duration-120 resize-y" />
        </label>
        <div className="flex flex-col gap-2 rounded-lg bg-surface-subtle p-4">
          <p className="text-body-sm text-on-surface-variant">{t("Extracted resume text and the job description are sent to Google Gemini. The file name, extracted text, and analysis are saved in this browser's history.")}</p>
          <label className="flex items-start gap-2 text-body-sm text-on-surface">
            <input type="checkbox" checked={consented} onChange={event => setConsented(event.target.checked)} className="mt-1 accent-ai-accent" />
            <span>{t("I agree to send the extracted resume text and job description to Google Gemini, and save the resume text and result in this browser session.")}</span>
          </label>
        </div>
        {error && <p role="alert" className="text-error-outline">{error}</p>}
        <p className="text-body-sm text-on-surface-muted">{t("This browser can only access analyses created here.")} {t("Analyses are available for 30 days after your last visit.")}</p>
        <button type="submit" disabled={analyzing} className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-[8px] bg-ai-accent hover:opacity-95 text-on-ai-accent text-label-lg shadow-sm transition-opacity duration-120 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ai-accent focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-70">
          <Sparkles className="size-[1em] shrink-0 text-title-md" aria-hidden />
          <span>{analyzing ? t("Analyzing resume...") : t("Analyze Resume with AI")}</span>
        </button>
      </form>
    </main>
  );
}
