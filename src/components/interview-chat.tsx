"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Bot, Send } from "lucide-react";
import { useLanguage } from "@/components/language-provider";

type Message = { id: number; role: "user" | "assistant"; content: string };

export function InterviewChat({ analysisId }: { analysisId: string }) {
  const { t, language } = useLanguage();
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [historyLoaded, setHistoryLoaded] = useState(false);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/interview?analysisId=${encodeURIComponent(analysisId)}`, { signal: controller.signal })
      .then(async response => {
        const data = await response.json() as { messages?: Message[]; error?: string };
        if (!response.ok || !data.messages) throw new Error(data.error ?? "Could not load the interview chat.");
        setMessages(data.messages);
        setHistoryLoaded(true);
        setLoading(false);
      })
      .catch(cause => {
        if (cause instanceof DOMException && cause.name === "AbortError") return;
        setError(cause instanceof Error ? cause.message : "Could not load the interview chat.");
        setLoading(false);
      });
    return () => controller.abort();
  }, [analysisId]);

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const message = draft.trim();
    if (!message || sending || !historyLoaded) return;
    setSending(true);
    setError("");
    try {
      const response = await fetch("/api/interview", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ analysisId, message, language }),
      });
      const data = await response.json() as { messages?: Message[]; error?: string };
      if (response.status === 409) {
        const refreshed = await fetch(`/api/interview?analysisId=${encodeURIComponent(analysisId)}`, { cache: "no-store" });
        if (!refreshed.ok) throw new Error("Could not load the interview chat.");
        const history = await refreshed.json() as { messages?: Message[] };
        if (!history.messages) throw new Error("Could not load the interview chat.");
        setMessages(history.messages);
      }
      if (!response.ok || !data.messages) throw new Error(data.error ?? "Could not get an AI response. Please try again.");
      setMessages(previous => [...previous, ...data.messages!]);
      setDraft("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not get an AI response. Please try again.");
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="flex flex-col gap-5 rounded-xl border border-outline bg-surface p-5 sm:p-6" aria-labelledby="interview-heading">
      <header className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-container text-ai-accent"><Bot className="size-5" aria-hidden /></span>
        <div><h2 id="interview-heading" className="text-title-md">{t("AI Interview Chat")}</h2><p className="text-body-sm text-on-surface-variant">{t("Practice by chatting with an AI interviewer about this role and your resume.")}</p></div>
      </header>
      <p className="text-body-sm text-on-surface-muted">{t("Your resume, job description, and messages are processed by Ollama on the machine running Hirely. The chat is saved with this analysis.")}</p>
      <div aria-live="polite" className="flex max-h-[480px] min-h-32 flex-col gap-3 overflow-y-auto rounded-lg bg-canvas p-4">
        {loading ? <p className="text-body-sm text-on-surface-muted">{t("Loading interview chat...")}</p> : messages.length === 0 ? <p className="text-body-sm text-on-surface-muted">{t("Say hello or ask the interviewer to start.")}</p> : messages.map(message => (
          <div key={message.id} className={message.role === "user" ? "max-w-[85%] self-end rounded-xl bg-ink px-4 py-3 text-on-primary" : "max-w-[85%] self-start rounded-xl border border-outline bg-surface px-4 py-3 text-on-surface"}>
            <span className="mb-1 block text-label-sm opacity-70">{t(message.role === "user" ? "You" : "AI Interviewer")}</span>
            <p className="whitespace-pre-wrap break-words text-body-sm">{message.content}</p>
          </div>
        ))}
        {sending && <p className="text-body-sm text-on-surface-muted">{t("AI is thinking...")}</p>}
      </div>
      {error && <p role="alert" className="text-body-sm text-error-outline">{t(error)}</p>}
      <form onSubmit={send} className="flex items-end gap-2">
        <label className="min-w-0 flex-1"><span className="sr-only">{t("Your interview response")}</span><textarea value={draft} onChange={event => setDraft(event.target.value)} disabled={sending || !historyLoaded} maxLength={5000} rows={2} placeholder={t("Type your answer...")} className="w-full resize-y rounded-lg border border-outline bg-surface px-3 py-2 text-body-md focus:border-ai-accent focus:outline-none focus:ring-2 focus:ring-primary-container disabled:opacity-60" /></label>
        <button type="submit" disabled={sending || !historyLoaded || !draft.trim()} className="inline-flex h-11 items-center gap-2 rounded-lg bg-ink px-4 text-label-lg text-on-primary hover:bg-primary-hover disabled:opacity-50"><Send className="size-4" aria-hidden />{t("Send")}</button>
      </form>
    </section>
  );
}
