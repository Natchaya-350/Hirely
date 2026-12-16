"use client";

import { useLanguage } from "@/components/language-provider";
import { useEffect, useState } from "react";
import { Clock, Bot, Mic, ArrowUp } from "lucide-react";

export default function InterviewRoom() {
  const { language, t } = useLanguage();
  const [draft, setDraft] = useState("");
  const [answers, setAnswers] = useState<string[]>([]);
  const [ended, setEnded] = useState(false);
  const [notice, setNotice] = useState("");
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (ended) return;
    const timer = setInterval(() => setSeconds(value => value + 1), 1000);
    return () => clearInterval(timer);
  }, [ended]);

  function record() {
    const Recognition = window.SpeechRecognition ?? window.webkitSpeechRecognition;
    if (!Recognition) {
      setNotice(t("Voice input is unavailable in this browser."));
      return;
    }
    const speech = new Recognition();
    speech.lang = language === "th" ? "th-TH" : "en-US";
    speech.onresult = event => {
      setDraft(value => (value + " " + event.results[0][0].transcript).trim());
      setNotice("");
    };
    speech.onerror = () => setNotice(t("Voice input failed. Check microphone access."));
    speech.start();
    setNotice(t("Listening…"));
  }
  return (
    <>

      <div className="bg-surface border-b border-outline px-6 py-3 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-wrap">
          <span role="status" className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-primary-container text-on-primary-container border border-primary-border text-label-sm">
            <span className="w-2 h-2 rounded-full bg-ai-accent" aria-hidden="true"></span>
            <span>{t("Senior Front-end Developer")}</span>
          </span>
          <div className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-surface-subtle border border-outline">
            <Clock className="size-[1em] shrink-0 text-label-md text-on-surface-muted" aria-hidden />
            <span className="font-mono text-mono-sm text-on-surface tabular-nums">{String(Math.floor(seconds / 60)).padStart(2, "0")}{t(":")}{String(seconds % 60).padStart(2, "0")}</span>
          </div>
        </div>
        <button onClick={() => setEnded(true)} disabled={ended} type="button" className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-[8px] bg-surface hover:bg-error-container text-on-error-container border border-error-outline text-label-md transition-colors duration-120 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-error-outline focus-visible:ring-offset-2">
          <span>{t("End &amp; Grade Interview")}</span>
        </button>
      </div>
      <main className="flex-1 flex flex-col justify-between max-w-4xl w-full mx-auto px-6 py-8 gap-8">
        <div className="flex flex-col gap-6">
          <div className="flex items-start gap-3 max-w-2xl">
            <div className="w-8 h-8 rounded-full bg-ink text-on-primary flex items-center justify-center shrink-0">
              <Bot className="size-[1em] shrink-0 text-label-lg" aria-hidden />
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-label-sm text-on-surface-variant">{t("AI Interviewer · Senior Front-end Developer")}</span>
              <div className="bg-surface-subtle text-on-surface rounded-[16px] px-4 py-3 border border-outline">
                <p className="text-body-md text-on-surface text-pretty">{t("Hi Maya! I reviewed your resume and noticed you built a modular React &amp; TypeScript component library for an internal dashboard. How did you structure your component APIs to prevent breaking changes across teams?")}</p>
              </div>
            </div>
          </div>
          <div className="flex items-start justify-end gap-3 self-end max-w-2xl">
            <div className="flex flex-col items-end gap-1">
              <span className="text-label-sm text-on-surface-variant">{t("You · 02:14")}</span>
              <div className="bg-ink text-on-primary rounded-[16px] px-4 py-3 shadow-sm">
                <p className="text-body-md text-on-primary text-pretty">{t("We enforced strict TypeScript discriminated unions for variant props, kept internal DOM structure private, and used Storybook visual snapshots in CI before publishing any minor release.")}</p>
              </div>
            </div>
          </div>
          <div className="flex items-start gap-3 max-w-2xl">
            <div className="w-8 h-8 rounded-full bg-ink text-on-primary flex items-center justify-center shrink-0">
              <Bot className="size-[1em] shrink-0 text-label-lg" aria-hidden />
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-label-sm text-on-surface-variant">{t("AI Interviewer · Follow-up")}</span>
              <div className="bg-surface-subtle text-on-surface rounded-[16px] px-4 py-3 border border-outline">
                <p className="text-body-md text-on-surface text-pretty">{t("Great approach. On your Next.js customer portal, how did you diagnose and reduce Largest Contentful Paint without hurting client-side interactivity?")}</p>
              </div>
            </div>
          </div>
        </div>
        <div aria-live="polite" className="flex flex-col gap-3">
          {answers.map((answer, index) => (
            <p key={index} className="max-w-2xl self-end rounded-2xl bg-ink px-4 py-3 text-on-primary wrap-anywhere">{answer}</p>
          ))}
          <p className="text-body-sm text-on-surface-muted">{ended ? t("Demo complete. Live grading is unavailable.") : t("Practice mode · Responses stay on this page. AI replies and grading are unavailable.")}</p>
        </div>
        {!ended && <form onSubmit={event => {
          event.preventDefault();
          if (!draft.trim()) return;
          setAnswers(previous => [...previous, draft.trim()]);
          setDraft("");
        }} className="sticky bottom-6 bg-surface border border-outline rounded-[12px] p-2 shadow-md flex items-center gap-2">
          <input value={draft} onChange={event => setDraft(event.target.value)} type="text" aria-label={t("Your interview response")} placeholder={t("Type your answer or tap the mic to speak...")} className="min-w-0 flex-1 border-0 bg-transparent px-3 py-2 text-body-md text-on-surface placeholder:text-on-surface-muted focus:ring-0 focus:outline-none" />
          <button type="button" onClick={record} aria-label={t("Record voice response")} className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-ai-accent hover:opacity-95 text-on-ai-accent transition-opacity duration-120 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ai-accent focus-visible:ring-offset-2 shrink-0">
            <Mic className="size-[1em] shrink-0 text-title-md" aria-hidden />
          </button>
          <button type="submit" aria-label={t("Send response")} className="inline-flex items-center justify-center gap-1 h-10 px-4 rounded-[8px] bg-ink hover:bg-primary-hover text-on-primary text-label-lg transition-colors duration-120 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 shrink-0">
            <span>{t("Send")}</span>
            <ArrowUp className="size-[1em] shrink-0 text-body-md" aria-hidden />
          </button>
        </form>}
        {notice && <p role="status">{notice}</p>}
      </main>
    </>
  );
}
