"use client";

import type { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import { Badge } from "@/shared/ui/badge";
import { auditColumns, type AuditFields } from "@/shared/ui/audit-columns";
import { DataTable, type DeleteResult } from "@/shared/ui/data-table";
import type { ListParams } from "@/shared/utils/list-params";

type Row = {
  id: string;
  text: string;
  is_active: boolean;
  difficulty: number;
  topic_name: string;
  subject_name: string;
} & AuditFields;

const DIFFICULTY = ["", "Easy", "Medium", "Hard"];

const columns: ColumnDef<Row>[] = [
  {
    id: "text",
    header: "Question",
    cell: ({ row }) => (
      <Link href={`/admin/questions/${row.original.id}/edit`} className="line-clamp-2 max-w-md font-medium text-primary hover:underline">
        {row.original.text}
      </Link>
    ),
  },
  { id: "subject", header: "Subject", cell: ({ row }) => row.original.subject_name },
  { id: "topic", header: "Topic", cell: ({ row }) => row.original.topic_name },
  { id: "difficulty", header: "Difficulty", cell: ({ row }) => <Badge variant="outline">{DIFFICULTY[row.original.difficulty]}</Badge> },
  {
    id: "is_active",
    header: "Status",
    cell: ({ row }) => <Badge variant={row.original.is_active ? "success" : "secondary"}>{row.original.is_active ? "Active" : "Inactive"}</Badge>,
  },
  ...auditColumns<Row>(),
];

export function QuestionsTable(props: {
  rows: Row[];
  total: number;
  page: number;
  params: ListParams;
  subjects: { value: string; label: string }[];
  topics: { value: string; label: string }[];
  onDelete: (ids: string[]) => Promise<DeleteResult>;
}) {
  const { params } = props;
  return (
    <DataTable
      entity="question"
      columns={columns}
      rows={props.rows}
      total={props.total}
      page={props.page}
      pageSize={params.pageSize}
      sort={params.sort}
      dir={params.dir}
      q={params.q}
      sortable={["text", "difficulty", "is_active", "created_at", "updated_at"]}
      filters={[
        { key: "subject", label: "Subject", options: props.subjects },
        { key: "topic", label: "Topic", options: props.topics },
        {
          key: "difficulty",
          label: "Difficulty",
          options: [
            { value: "1", label: "Easy" },
            { value: "2", label: "Medium" },
            { value: "3", label: "Hard" },
          ],
        },
      ]}
      filterValues={params.filters}
      getRowId={(r) => r.id}
      editHref={(r) => `/admin/questions/${r.id}/edit`}
      onDelete={props.onDelete}
      newHref="/admin/questions/new"
      emptyDescription="Add questions one by one or import a CSV."
    />
  );
}
