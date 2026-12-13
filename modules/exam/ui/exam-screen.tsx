"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Alert } from "@/shared/ui/alert";
import { Button } from "@/shared/ui/button";
import { saveAnswer, submitAttempt } from "../actions/answer-attempt";
import { paletteState, type PaletteState } from "../domain/palette";
import { formatClock, remainingMs, serverOffsetMs, timerLevel } from "../domain/timer";
import type { ExamView } from "../queries/attempts";

type Running = Extract<ExamView, { state: "running" }>;
type SaveStatus = "saved" | "saving" | "offline";

const paletteClass: Record<PaletteState, string> = {
  unanswered: "border-border bg-background text-text",
  answered: "border-primary bg-primary-light text-primary",
  flagged: "border-warning bg-warning-bg text-warning",
  current: "border-primary bg-primary text-background",
};
const paletteWord: Record<PaletteState, string> = {
  unanswered: "not answered",
  answered: "answered",
  flagged: "flagged",
  current: "current",
};
const timerClass = { normal: "text-text", warning: "text-warning", danger: "text-danger" } as const;
const timerWord = { normal: "", warning: "Low time", danger: "Time almost up" } as const;

const leaveBody = (pending: Map<string, string | null>) =>
  JSON.stringify({ pending: [...pending].map(([questionId, optionId]) => ({ questionId, optionId })) });

const SAVE_DELAY_MS = 250;
const RETRY_MS = 3000;

export function ExamScreen({ view }: { view: Running }) {
  const router = useRouter();
  const total = view.questions.length;
  const endsAtMs = new Date(view.endsAt).getTime();

  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>(view.answers);
  const [flags, setFlags] = useState<Set<string>>(new Set());
  const [status, setStatus] = useState<SaveStatus>("saved");
  const [confirming, setConfirming] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Remaining time at the first paint comes from the server values alone.
  const [remaining, setRemaining] = useState(() => remainingMs(endsAtMs, view.serverNow));

  const pending = useRef(new Map<string, string | null>());
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const flushing = useRef(false);
  const ended = useRef(false);
  const leaveConfirmed = useRef(false);
  const answeredRef = useRef(0);
  const flagKey = `exam-flags:${view.attemptId}`;

  // Flags are browser state only (not stored on the server).
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(flagKey) ?? "[]") as string[];
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time load of browser-only state
      setFlags(new Set(saved));
    } catch {
      /* ignore a corrupt value */
    }
  }, [flagKey]);

  const finish = useCallback(() => {
    ended.current = true;
    router.refresh();
  }, [router]);

  /** Sends pending answers; keeps the failed ones and retries. Resolves when none are left or the exam ended. */
  const flush = useCallback(async (): Promise<void> => {
    if (flushing.current || ended.current) return;
    flushing.current = true;
    try {
      while (pending.current.size > 0 && !ended.current) {
        const [questionId, optionId] = pending.current.entries().next().value as [string, string | null];
        setStatus("saving");
        let result;
        try {
          result = await saveAnswer({ attemptId: view.attemptId, questionId, optionId });
        } catch {
          setStatus("offline");
          timer.current = setTimeout(() => void flush(), RETRY_MS);
          return;
        }
        if (result.ok) {
          // keep the entry if the student changed it again while saving
          if (pending.current.get(questionId) === optionId) pending.current.delete(questionId);
        } else if (result.ended) {
          finish();
          return;
        } else {
          pending.current.delete(questionId);
          setError(result.error);
        }
      }
      setStatus("saved");
    } finally {
      flushing.current = false;
    }
  }, [view.attemptId, finish]);

  const queue = (questionId: string, optionId: string | null) => {
    pending.current.set(questionId, optionId);
    setStatus("saving");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => void flush(), SAVE_DELAY_MS);
  };

  const choose = (questionId: string, optionId: string | null) => {
    setError(null);
    setAnswers((prev) => {
      const next = { ...prev };
      if (optionId) next[questionId] = optionId;
      else delete next[questionId];
      return next;
    });
    queue(questionId, optionId);
  };

  const toggleFlag = (questionId: string) => {
    setFlags((prev) => {
      const next = new Set(prev);
      if (!next.delete(questionId)) next.add(questionId);
      try {
        localStorage.setItem(flagKey, JSON.stringify([...next]));
      } catch {
        /* storage may be unavailable */
      }
      return next;
    });
  };

  const submit = useCallback(async () => {
    if (ended.current || submitting) return;
    setSubmitting(true);
    if (timer.current) clearTimeout(timer.current);
    // pending saves flush before the submit; one more try if the first one failed
    for (let i = 0; i < 2 && pending.current.size > 0; i++) {
      while (flushing.current) await new Promise((r) => setTimeout(r, 50));
      await flush();
    }
    const result = await submitAttempt(view.attemptId).catch(() => null);
    if (!result?.ok) {
      setSubmitting(false);
      setConfirming(false);
      setError(result?.error ?? "Could not submit. Check your connection and try again.");
      return;
    }
    finish();
  }, [flush, finish, submitting, view.attemptId]);

  // Countdown from the server clock: offset = server time - browser time at load.
  useEffect(() => {
    const offset = serverOffsetMs(view.serverNow, Date.now());
    const id = setInterval(() => setRemaining(remainingMs(endsAtMs, Date.now() + offset)), 250);
    return () => clearInterval(id);
  }, [endsAtMs, view.serverNow]);

  // Time is up: submit what is saved. The server also rejects anything later.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the submit itself updates state
    if (remaining <= 0) void submit();
  }, [remaining, submit]);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const question = view.questions[index];
  const level = timerLevel(remaining);
  const answeredCount = view.questions.filter((q) => answers[q.id]).length;
  const flaggedCount = view.questions.filter((q) => flags.has(q.id)).length;

  useEffect(() => {
    answeredRef.current = answeredCount;
  }, [answeredCount]);

  const leavePayload = () => leaveBody(pending.current);

  /** Student confirmed leaving: save, submit what is answered, then reload. */
  const leaveNow = async () => {
    leaveConfirmed.current = true;
    ended.current = true;
    if (timer.current) clearTimeout(timer.current);
    try {
      await fetch(`/api/exam/${view.attemptId}/leave`, { method: "POST", body: leavePayload(), keepalive: true });
    } catch {
      /* the server still closes it at ends_at */
    }
    window.location.reload();
  };

  // Leaving the page (refresh, close, back): warn if anything is answered; the
  // answered questions are submitted on the way out. With no answer, nothing is
  // submitted and the attempt stays open. Browsers show their own wording.
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (leaveConfirmed.current || ended.current) return;
      if (answeredRef.current > 0 || pending.current.size > 0) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    const out = () => {
      if (ended.current || leaveConfirmed.current) return;
      navigator.sendBeacon(`/api/exam/${view.attemptId}/leave`, leaveBody(pending.current));
    };
    // F5 / Ctrl+R / Cmd+R: our own popup instead of reloading at once.
    const keys = (e: KeyboardEvent) => {
      const reload = e.key === "F5" || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "r");
      if (reload && answeredRef.current > 0) {
        e.preventDefault();
        setLeaving(true);
      }
    };
    window.addEventListener("beforeunload", warn);
    window.addEventListener("pagehide", out);
    window.addEventListener("keydown", keys);
    return () => {
      window.removeEventListener("beforeunload", warn);
      window.removeEventListener("pagehide", out);
      window.removeEventListener("keydown", keys);
    };
  }, [view.attemptId]);

  // Escape closes either popup.
  useEffect(() => {
    if (!leaving && !confirming) return;
    const close = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || submitting) return;
      setLeaving(false);
      setConfirming(false);
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [leaving, confirming, submitting]);

  // No copying, cutting, pasting, dragging or context menu on the exam page.
  useEffect(() => {
    const block = (e: Event) => e.preventDefault();
    const events = ["copy", "cut", "paste", "contextmenu", "dragstart"] as const;
    events.forEach((n) => document.addEventListener(n, block));
    return () => events.forEach((n) => document.removeEventListener(n, block));
  }, []);

  return (
    <div className="select-none space-y-4">
      <div className="sticky top-0 z-10 -mx-4 flex flex-wrap items-center justify-between gap-2 border-b border-border bg-background px-4 py-3">
        <div>
          <h1 className="text-base font-semibold">{view.templateName}</h1>
          <p className="text-sm text-muted" aria-live="polite" data-testid="save-status">
            {status === "saved" && "All answers saved"}
            {status === "saving" && "Saving…"}
            {status === "offline" && "Offline. Retrying…"}
          </p>
        </div>
        <div className="text-right">
          <p className={`text-2xl font-semibold tabular-nums ${timerClass[level]}`} data-testid="timer" role="timer">
            <span className="sr-only">Time left </span>
            {formatClock(remaining)}
          </p>
          {level !== "normal" && <p className={`text-sm font-medium ${timerClass[level]}`}>{timerWord[level]}</p>}
        </div>
      </div>

      {error && <Alert tone="danger">{error}</Alert>}

      <div className="grid gap-6 lg:grid-cols-[1fr_16rem]">
        <section aria-label={`Question ${index + 1} of ${total}`} className="space-y-4">
          <p className="text-sm text-muted">
            Question {index + 1} of {total}
          </p>
          <p className="whitespace-pre-wrap text-lg" data-testid="question-text">
            {question.text}
          </p>
          <fieldset className="space-y-2">
            <legend className="sr-only">Choose one answer</legend>
            {question.options.map((o) => {
              const checked = answers[question.id] === o.id;
              return (
                <label
                  key={o.id}
                  className={`flex min-h-11 cursor-pointer items-start gap-3 rounded-control border px-4 py-3 ${
                    checked ? "border-primary bg-primary-light" : "border-border bg-background hover:bg-surface"
                  }`}
                >
                  <input
                    type="radio"
                    name={`q-${question.id}`}
                    checked={checked}
                    onChange={() => choose(question.id, o.id)}
                    className="mt-1 size-4 accent-primary"
                  />
                  <span>
                    <span className="font-medium">{o.label}.</span> {o.text}
                  </span>
                </label>
              );
            })}
          </fieldset>

          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => setIndex((i) => Math.max(0, i - 1))} disabled={index === 0}>
              Previous
            </Button>
            <Button variant="secondary" onClick={() => setIndex((i) => Math.min(total - 1, i + 1))} disabled={index === total - 1}>
              Next
            </Button>
            <Button variant="secondary" onClick={() => toggleFlag(question.id)} aria-pressed={flags.has(question.id)}>
              {flags.has(question.id) ? "Remove flag" : "Flag for review"}
            </Button>
            {answers[question.id] && (
              <Button variant="secondary" onClick={() => choose(question.id, null)}>
                Clear answer
              </Button>
            )}
          </div>
        </section>

        <aside aria-label="Question palette" className="space-y-3">
          <ul className="grid grid-cols-5 gap-2" data-testid="palette">
            {view.questions.map((q, i) => {
              const state = paletteState({ isCurrent: i === index, flagged: flags.has(q.id), answered: !!answers[q.id] });
              return (
                <li key={q.id}>
                  <button
                    type="button"
                    onClick={() => setIndex(i)}
                    aria-label={`Question ${i + 1}, ${paletteWord[state]}`}
                    aria-current={i === index ? "true" : undefined}
                    data-state={state}
                    className={`min-h-11 w-full rounded-control border text-sm font-medium ${paletteClass[state]}`}
                  >
                    {i + 1}
                    {flags.has(q.id) && <span aria-hidden="true" className="ml-0.5 text-xs">F</span>}
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="text-xs text-muted">F marks a flagged question. Blue is answered, solid blue is the current one.</p>
          <p className="text-sm text-muted">
            Answered {answeredCount} of {total}. Flagged {flaggedCount}.
          </p>
          <Button className="w-full" onClick={() => setConfirming(true)} disabled={submitting}>
            Submit exam
          </Button>
        </aside>
      </div>

      {leaving && (
        <div role="alertdialog" aria-labelledby="leave-title" className="space-y-3 rounded-control border border-warning bg-warning-bg p-4 text-text">
          <h2 id="leave-title" className="text-lg font-semibold">
            Leave the exam?
          </h2>
          <p className="text-sm">
            You are leaving the exam page. Your {answeredCount} answered question(s) will be submitted automatically and you cannot continue.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button autoFocus onClick={() => void leaveNow()}>
              Leave and submit
            </Button>
            <Button variant="secondary" onClick={() => setLeaving(false)}>
              Stay in the exam
            </Button>
          </div>
        </div>
      )}

      {confirming && (
        <div role="alertdialog" aria-labelledby="submit-title" className="space-y-3 rounded-control border border-border bg-surface p-4">
          <h2 id="submit-title" className="text-lg font-semibold">
            Submit this exam?
          </h2>
          <p className="text-sm">
            You answered {answeredCount} of {total} questions.
            {total - answeredCount > 0 && ` ${total - answeredCount} not answered.`}
            {flaggedCount > 0 && ` ${flaggedCount} flagged.`} You cannot change answers after you submit.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button autoFocus onClick={() => void submit()} disabled={submitting} aria-busy={submitting}>
              {submitting ? "Submitting…" : "Yes, submit"}
            </Button>
            <Button variant="secondary" onClick={() => setConfirming(false)} disabled={submitting}>
              Keep working
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
