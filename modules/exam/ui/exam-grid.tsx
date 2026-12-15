"use client";

import { SearchIcon } from "lucide-react";
import { useState } from "react";
import type { StartOptions } from "@/modules/catalog";
import type { ExamListing } from "../queries/attempts";
import { EmptyState } from "@/shared/ui/empty-state";
import { Input } from "@/shared/ui/input";
import { ExamCard } from "./exam-card";

/** Search box above a grid of exam cards. Filters by exam name as you type. */
export function ExamGrid({
  templates,
  running,
  options,
}: {
  templates: ExamListing["templates"];
  running: Record<string, string>;
  options: StartOptions;
}) {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const shown = q ? templates.filter((t) => t.name.toLowerCase().includes(q)) : templates;
  return (
    <div className="flex flex-col gap-4">
      <div className="relative">
        <SearchIcon aria-hidden className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search exams"
          aria-label="Search exams"
          className="pl-9"
        />
      </div>
      {shown.length === 0 ? (
        <EmptyState title="No exam matches" description={`Nothing found for “${query}”.`} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {shown.map((t) => (
            <ExamCard key={t.id} template={t} resume={!!running[t.id]} options={options} />
          ))}
        </div>
      )}
    </div>
  );
}
