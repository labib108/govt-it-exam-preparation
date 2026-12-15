"use client";

import type { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import { Badge } from "@/shared/ui/badge";
import { auditColumns, type AuditFields } from "@/shared/ui/audit-columns";
import { DataTable, type DeleteResult } from "@/shared/ui/data-table";
import type { ListParams } from "@/shared/utils/list-params";

type Row = {
  id: string;
  name: string;
  total_questions: number;
  duration_minutes: number;
  negative_mark: number;
  required_plan: "free" | "paid";
  is_published: boolean;
  kind: "topic_wise" | "subject_random" | "subject_custom" | "legacy_mix";
} & AuditFields;

const KIND_LABEL = {
  topic_wise: "Topic wise",
  subject_random: "Subject, random",
  subject_custom: "Subject, custom",
  legacy_mix: "Subject mix (old)",
} as const;

const columns: ColumnDef<Row>[] = [
  {
    id: "name",
    header: "Name",
    cell: ({ row }) => (
      <Link href={`/admin/templates/${row.original.id}/edit`} className="font-medium text-primary hover:underline">
        {row.original.name}
      </Link>
    ),
  },
  { id: "kind", header: "Type", cell: ({ row }) => KIND_LABEL[row.original.kind] },
  { id: "total_questions", header: "Questions", cell: ({ row }) => row.original.total_questions },
  { id: "duration_minutes", header: "Minutes", cell: ({ row }) => row.original.duration_minutes },
  { id: "negative_mark", header: "Negative mark", cell: ({ row }) => row.original.negative_mark },
  {
    id: "required_plan",
    header: "Plan",
    cell: ({ row }) => <Badge variant={row.original.required_plan === "paid" ? "info" : "outline"}>{row.original.required_plan}</Badge>,
  },
  {
    id: "status",
    header: "Status",
    cell: ({ row }) => <Badge variant={row.original.is_published ? "success" : "secondary"}>{row.original.is_published ? "Published" : "Draft"}</Badge>,
  },
  ...auditColumns<Row>(),
];

export function TemplatesTable(props: {
  rows: Row[];
  total: number;
  page: number;
  params: ListParams;
  onDelete: (ids: string[]) => Promise<DeleteResult>;
  onSetPublished: (id: string, published: boolean) => Promise<DeleteResult>;
}) {
  const { params } = props;
  return (
    <DataTable
      entity="template"
      columns={columns}
      rows={props.rows}
      total={props.total}
      page={props.page}
      pageSize={params.pageSize}
      sort={params.sort}
      dir={params.dir}
      q={params.q}
      sortable={["name", "total_questions", "duration_minutes", "required_plan", "created_at", "updated_at"]}
      filters={[
        {
          key: "plan",
          label: "Plan",
          options: [
            { value: "free", label: "Free" },
            { value: "paid", label: "Paid" },
          ],
        },
        {
          key: "status",
          label: "Status",
          options: [
            { value: "published", label: "Published" },
            { value: "draft", label: "Draft" },
          ],
        },
      ]}
      filterValues={params.filters}
      getRowId={(r) => r.id}
      editHref={(r) => `/admin/templates/${r.id}/edit`}
      rowActions={(r) => [
        {
          label: r.is_published ? "Unpublish" : "Publish",
          run: () => props.onSetPublished(r.id, !r.is_published),
        },
      ]}
      onDelete={props.onDelete}
      newHref="/admin/templates/new"
      emptyDescription="Create a template so students can start an exam."
    />
  );
}
