"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Alert } from "@/shared/ui/alert";
import { Button } from "@/shared/ui/button";
import { ConfirmDialog } from "@/shared/ui/confirm-dialog";
import { ExamLayout } from "@/shared/ui/layouts/exam-layout";
import { cn } from "@/shared/utils/cn";
import { saveAnswer, submitAttempt } from "../actions/answer-attempt";
import { formatClock, remainingMs, serverOffsetMs, timerLevel } from "../domain/timer";
import type { ExamView } from "../queries/attempts";
import { AnswerOptions } from "./answer-options";
import { QuestionPalette } from "./question-palette";

type Running = Extract<ExamView, { state: "running" }>;
type SaveStatus = "saved" | "saving" | "offline";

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

  /** Question nearest the top of the screen; drives the palette highlight. */
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>(view.answers);
  const [flags, setFlags] = useState<Set<string>>(new Set());
  const [status, setStatus] = useState<SaveStatus>("saved");
  const [confirming, setConfirming] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [leaving, setLeaving] = useState(false);
  /** What happens after the student confirms leaving: reload the page or go back. */
  const leaveTarget = useRef<"reload" | "back">("reload");
  const [error, setError] = useState<string | null>(null);
  // Remaining time at the first paint comes from the server values alone.
  const [remaining, setRemaining] = useState(() => remainingMs(endsAtMs, view.serverNow));

  const pending = useRef(new Map<string, string | null>());
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const flushing = useRef(false);
  const ended = useRef(false);
  const leaveConfirmed = useRef(false);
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

  const level = timerLevel(remaining);
  const answeredCount = view.questions.filter((q) => answers[q.id]).length;
  const flaggedCount = view.questions.filter((q) => flags.has(q.id)).length;

  const leavePayload = () => leaveBody(pending.current);

  /** Student confirmed leaving: save, submit what is answered, then reload. */
  const leaveNow = async () => {
    const target = leaveTarget.current;
    leaveConfirmed.current = true;
    ended.current = true;
    if (timer.current) clearTimeout(timer.current);
    try {
      await fetch(`/api/exam/${view.attemptId}/leave`, { method: "POST", body: leavePayload(), keepalive: true });
    } catch {
      /* the server still closes it at ends_at */
    }
    if (target === "back") {
      // two entries back: the extra guard entry we pushed, then the exam page itself
      window.history.go(-2);
      setTimeout(() => router.push("/dashboard"), 1500); // nothing to go back to
      return;
    }
    window.location.reload();
  };

  // Leaving the page (refresh, close, back): warn if anything is answered; the
  // answered questions are submitted on the way out. With no answer, nothing is
  // submitted and the attempt stays open. Browsers show their own wording.
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (leaveConfirmed.current || ended.current) return;
      e.preventDefault();
      e.returnValue = "";
    };
    const out = () => {
      if (ended.current || leaveConfirmed.current) return;
      navigator.sendBeacon(`/api/exam/${view.attemptId}/leave`, leaveBody(pending.current));
    };
    // F5 / Ctrl+R / Cmd+R: our own popup instead of reloading at once.
    const keys = (e: KeyboardEvent) => {
      const reload = e.key === "F5" || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "r");
      if (reload) {
        e.preventDefault();
        leaveTarget.current = "reload";
        setLeaving(true);
      }
    };
    // Back button: stay on the page and ask first. A guard history entry makes
    // "back" land on this page again instead of leaving it.
    window.history.pushState({ examGuard: true }, "", window.location.href);
    const back = () => {
      if (ended.current || leaveConfirmed.current) return;
      window.history.pushState({ examGuard: true }, "", window.location.href);
      leaveTarget.current = "back";
      setLeaving(true);
    };
    window.addEventListener("popstate", back);
    window.addEventListener("beforeunload", warn);
    window.addEventListener("pagehide", out);
    window.addEventListener("keydown", keys);
    return () => {
      window.removeEventListener("beforeunload", warn);
      window.removeEventListener("pagehide", out);
      window.removeEventListener("keydown", keys);
      window.removeEventListener("popstate", back);
    };
  }, [view.attemptId]);

  // No copying, cutting, pasting, dragging or context menu on the exam page.
  useEffect(() => {
    const block = (e: Event) => e.preventDefault();
    const events = ["copy", "cut", "paste", "contextmenu", "dragstart"] as const;
    events.forEach((n) => document.addEventListener(n, block));
    return () => events.forEach((n) => document.removeEventListener(n, block));
  }, []);

  // Highlight the question that is at the top of the screen while scrolling.
  useEffect(() => {
    const seen = new Set<number>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const i = Number((e.target as HTMLElement).dataset.index);
          if (e.isIntersecting) seen.add(i);
          else seen.delete(i);
        }
        if (seen.size > 0) setIndex(Math.min(...seen));
      },
      { rootMargin: "-96px 0px -55% 0px" },
    );
    document.querySelectorAll("section[data-index]").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
  const answeredIds = new Set(Object.keys(answers));
  const palette = (
    <QuestionPalette
      questionIds={view.questions.map((q) => q.id)}
      current={index}
      answered={answeredIds}
      flagged={flags}
      submitting={submitting}
      onSelect={(i) => {
        setIndex(i);
        document.getElementById(`q-${view.questions[i].id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
      }}
      onSubmit={() => setConfirming(true)}
    />
  );

  return (
    <div className="select-none">
      <ExamLayout
        title={view.templateName}
        status={
          <p aria-live="polite" data-testid="save-status">
            {status === "saved" && "All answers saved"}
            {status === "saving" && "Saving…"}
            {status === "offline" && "Offline. Retrying…"}
          </p>
        }
        timer={
          <div className="text-right">
            <p className={cn("text-2xl font-semibold tabular-nums", timerClass[level])} data-testid="timer" role="timer">
              <span className="sr-only">Time left </span>
              {formatClock(remaining)}
            </p>
            {level !== "normal" && <p className={cn("text-sm font-medium", timerClass[level])}>{timerWord[level]}</p>}
          </div>
        }
        panel={palette}
      >
        <div className="flex flex-col gap-4">
          {error && <Alert tone="danger">{error}</Alert>}
          {view.questions.map((q, i) => (
            <section
              key={q.id}
              id={`q-${q.id}`}
              data-index={i}
              aria-label={`Question ${i + 1} of ${total}`}
              className="flex scroll-mt-24 flex-col gap-4 rounded-lg border border-border p-4 sm:p-5"
            >
              <p className="text-sm text-muted">
                Question {i + 1} of {total}
              </p>
              <p className="whitespace-pre-wrap text-lg" data-testid="question-text">
                {q.text}
              </p>
              <AnswerOptions questionId={q.id} options={q.options} value={answers[q.id]} onChange={(optionId) => choose(q.id, optionId)} />
              <div className="flex flex-wrap gap-2">
                <Button variant="secondary" onClick={() => toggleFlag(q.id)} aria-pressed={flags.has(q.id)}>
                  {flags.has(q.id) ? "Remove flag" : "Flag for review"}
                </Button>
                {answers[q.id] && (
                  <Button variant="secondary" onClick={() => choose(q.id, null)}>
                    Clear answer
                  </Button>
                )}
              </div>
            </section>
          ))}
          <Button className="w-full sm:w-auto sm:self-end" onClick={() => setConfirming(true)} disabled={submitting}>
            Submit exam
          </Button>
        </div>
      </ExamLayout>

      <ConfirmDialog
        open={leaving}
        onOpenChange={setLeaving}
        title="Leave the exam?"
        description={`You are leaving the exam area. Your ${answeredCount} answered question(s) will be submitted automatically and you cannot continue.`}
        confirmLabel="OK, leave and submit"
        cancelLabel="Stay in the exam"
        tone="default"
        onConfirm={() => void leaveNow()}
      />

      <ConfirmDialog
        open={confirming}
        onOpenChange={(open) => !submitting && setConfirming(open)}
        title="Submit this exam?"
        description={`You answered ${answeredCount} of ${total} questions.${total - answeredCount > 0 ? ` ${total - answeredCount} not answered.` : ""}${flaggedCount > 0 ? ` ${flaggedCount} flagged.` : ""} You cannot change answers after you submit.`}
        confirmLabel="Yes, submit"
        cancelLabel="Keep working"
        tone="default"
        pending={submitting}
        onConfirm={() => void submit()}
      />
    </div>
  );
}
