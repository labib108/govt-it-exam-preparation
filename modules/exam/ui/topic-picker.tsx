"use client";

import { SearchIcon } from "lucide-react";
import { useMemo, useState } from "react";
import type { StartOptions } from "@/modules/catalog";
import { ActionForm } from "@/shared/ui/action-form";
import { Badge } from "@/shared/ui/badge";
import { Input } from "@/shared/ui/input";
import { cn } from "@/shared/utils/cn";
import { startExam } from "../actions/start-attempt";
import { startConfirm, type ExamRulesInput } from "./exam-rules";

/**
 * Topic chooser for a topic-wise exam: topics grouped by subject as radio
 * cards, with a search box. Nothing starts until a topic is picked.
 */
export function TopicPicker({ templateId, options, rules }: { templateId: string; options: StartOptions; rules: ExamRulesInput }) {
  const [query, setQuery] = useState("");
  const [topicId, setTopicId] = useState("");
  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    return options.subjects
      .map((s) => ({
        subject: s,
        topics: options.topics.filter((t) => t.subject_id === s.id && (!q || t.name.toLowerCase().includes(q))),
      }))
      .filter((g) => g.topics.length > 0);
  }, [options, query]);
  const chosen = options.topics.find((t) => t.id === topicId);

  return (
    <ActionForm
      action={startExam}
      submitLabel="Start exam"
      submitDisabled={!chosen}
      submitPosition="top"
      confirm={startConfirm(rules)}
      summary={
        chosen ? (
          <>
            <p className="text-xs text-muted-foreground">Selected topic</p>
            <p className="truncate font-semibold text-foreground">{chosen.name}</p>
          </>
        ) : (
          <p className="text-muted-foreground">Choose a topic below to start.</p>
        )
      }
      className="flex flex-col gap-5"
    >
      <input type="hidden" name="template_id" value={templateId} />
      <div className="relative">
        <SearchIcon aria-hidden className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search topics"
          aria-label="Search topics"
          className="pl-9"
        />
      </div>
      {groups.length === 0 ? (
        <p className="rounded-control border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground">
          No topic matches “{query}”.
        </p>
      ) : (
        <div className="flex flex-col gap-6">
          {groups.map(({ subject, topics }) => (
            <fieldset key={subject.id} className="flex flex-col gap-3">
              <legend className="mb-3 flex w-full items-center justify-between gap-2 text-sm font-semibold text-foreground">
                <span>{subject.name}</span>
                <Badge variant="secondary">{subject.questions} questions</Badge>
              </legend>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {topics.map((t) => {
                  const empty = t.questions === 0;
                  return (
                    <label key={t.id} className={cn("relative block", empty ? "cursor-not-allowed opacity-50" : "cursor-pointer")}>
                      <input
                        type="radio"
                        name="topic_id"
                        value={t.id}
                        checked={topicId === t.id}
                        disabled={empty}
                        onChange={() => setTopicId(t.id)}
                        className="peer sr-only"
                      />
                      <span className="flex min-h-11 items-center justify-between gap-3 rounded-control border border-border bg-card px-3 py-2.5 text-sm transition-colors hover:border-primary peer-checked:border-primary peer-checked:bg-primary-light peer-focus-visible:ring-[3px] peer-focus-visible:ring-ring/50">
                        <span className="font-medium text-foreground">{t.name}</span>
                        <span className="shrink-0 text-xs text-muted-foreground">{empty ? "No questions" : `${t.questions} Qs`}</span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          ))}
        </div>
      )}
    </ActionForm>
  );
}
