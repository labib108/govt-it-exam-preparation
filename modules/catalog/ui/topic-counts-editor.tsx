"use client";

import { X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/ui/select";

type Row = { topic: string; count: string };
type Topic = { id: string; name: string };

const isComplete = (r: Row) => r.topic !== "" && /^[1-9]\d*$/.test(r.count);
const toRecord = (rows: Row[]) => Object.fromEntries(rows.filter((r) => r.topic !== "").map((r) => [r.topic, r.count]));

/**
 * Pick a topic and its question count; once the row is filled the next row appears.
 * Reports `topic id -> count` (as strings) to the parent. Remount it (change `key`) to reset.
 */
export function TopicCountsEditor({
  topics,
  value,
  onChange,
}: {
  topics: Topic[];
  value: Record<string, string>;
  onChange: (counts: Record<string, string>) => void;
}) {
  const [rows, setRows] = useState<Row[]>(() => {
    const start = topics.filter((t) => value[t.id]).map((t) => ({ topic: t.id, count: value[t.id] }));
    return start.length > 0 ? start : [{ topic: "", count: "" }];
  });

  const chosen = new Set(rows.map((r) => r.topic).filter(Boolean));
  const last = rows[rows.length - 1];
  const remaining = topics.filter((t) => !chosen.has(t.id));
  // The next row shows once the last one is complete and a topic is still free.
  const shown = isComplete(last) && remaining.length > 0 ? [...rows, { topic: "", count: "" }] : rows;

  function update(index: number, patch: Partial<Row>) {
    const next = [...rows];
    if (index >= next.length) next.push({ topic: "", count: "" });
    next[index] = { ...next[index], ...patch };
    setRows(next);
    onChange(toRecord(next));
  }

  function remove(index: number) {
    const next = rows.filter((_, i) => i !== index);
    const kept = next.length > 0 ? next : [{ topic: "", count: "" }];
    setRows(kept);
    onChange(toRecord(kept));
  }

  return (
    <div className="flex flex-col gap-3">
      {shown.map((row, i) => (
        <div key={row.topic || `new-${i}`} className="grid grid-cols-[minmax(0,1fr)_6rem_auto] items-center gap-2">
          <Select value={row.topic} onValueChange={(v) => update(i, { topic: v })}>
            <SelectTrigger className="w-full" aria-label={`Topic ${i + 1}`}>
              <SelectValue placeholder="Choose a topic…" />
            </SelectTrigger>
            <SelectContent>
              {topics
                .filter((t) => t.id === row.topic || !chosen.has(t.id))
                .map((t) => (
                  <SelectItem key={t.id} value={t.id}>
                    {t.name}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
          <Input
            inputMode="numeric"
            placeholder="Count"
            aria-label={`Questions for topic ${i + 1}`}
            value={row.count}
            onChange={(e) => update(i, { count: e.target.value })}
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={`Remove topic ${i + 1}`}
            disabled={i >= rows.length || (rows.length === 1 && !row.topic && !row.count)}
            onClick={() => remove(i)}
          >
            <X />
          </Button>
        </div>
      ))}
    </div>
  );
}
