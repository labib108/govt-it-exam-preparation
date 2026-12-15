"use client";

import type { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import type { AttemptRow } from "@/modules/scoring";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { DataTable } from "@/shared/ui/data-table";
import type { ListParams } from "@/shared/utils/list-params";

const columns: ColumnDef<AttemptRow>[] = [
  { id: "templateName", header: "Exam", cell: ({ row }) => <span className="font-medium">{row.original.templateName}</span> },
  { id: "startedAt", header: "Date", cell: ({ row }) => new Date(row.original.startedAt).toISOString().slice(0, 10) },
  { id: "status", header: "Status", // Label and tone come from the scoring domain (`attemptStatus`), so the mapping exists once.
    cell: ({ row }) => <Badge variant={row.original.statusTone}>{row.original.statusLabel}</Badge> },
  { id: "score", header: "Score", cell: ({ row }) => row.original.score ?? "-" },
  { id: "correct", header: "Correct", cell: ({ row }) => row.original.correct ?? 0 },
  { id: "wrong", header: "Wrong", cell: ({ row }) => row.original.wrong ?? 0 },
  { id: "skipped", header: "Skipped", cell: ({ row }) => row.original.skipped ?? 0 },
  {
    id: "open",
    header: () => <span className="sr-only">Open</span>,
    enableHiding: false,
    cell: ({ row }) => (
      <Button asChild variant="secondary" size="sm">
        <Link href={`/results/${row.original.id}`} aria-label={`View result for ${row.original.templateName}`}>
          View result
        </Link>
      </Button>
    ),
  },
];

export function AttemptsTable({ rows, total, page, params }: { rows: AttemptRow[]; total: number; page: number; params: ListParams }) {
  return (
    <DataTable
      entity="attempt"
      columns={columns}
      rows={rows}
      total={total}
      page={page}
      pageSize={params.pageSize}
      sort={params.sort}
      dir={params.dir}
      q={params.q}
      sortable={["templateName", "startedAt", "score"]}
      filters={[
        {
          key: "status",
          label: "Status",
          options: [
            { value: "submitted", label: "Submitted" },
            { value: "auto_submitted", label: "Time up, submitted" },
          ],
        },
      ]}
      filterValues={params.filters}
      getRowId={(r) => r.id}
      searchLabel="Search attempts"
      emptyTitle="No attempts yet"
      emptyDescription="Finish a mock exam and it will show up here."
    />
  );
}
