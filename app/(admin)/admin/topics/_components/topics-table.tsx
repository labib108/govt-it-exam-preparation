"use client";

import type { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import { auditColumns, type AuditFields } from "@/shared/ui/audit-columns";
import { DataTable, type DeleteResult } from "@/shared/ui/data-table";
import type { ListParams } from "@/shared/utils/list-params";

type Row = { id: string; name: string; subject: string; questions: number } & AuditFields;

const columns: ColumnDef<Row>[] = [
  {
    id: "name",
    header: "Name",
    cell: ({ row }) => (
      <Link href={`/admin/topics/${row.original.id}/edit`} className="font-medium text-primary hover:underline">
        {row.original.name}
      </Link>
    ),
  },
  { id: "subject", header: "Subject", cell: ({ row }) => row.original.subject },
  {
    id: "questions",
    header: "Questions",
    cell: ({ row }) => (
      <Link href={`/admin/questions?topic=${row.original.id}`} className="text-primary hover:underline">
        {row.original.questions}
      </Link>
    ),
  },
  ...auditColumns<Row>(),
];

export function TopicsTable(props: {
  rows: Row[];
  total: number;
  page: number;
  params: ListParams;
  subjects: { value: string; label: string }[];
  onDelete: (ids: string[]) => Promise<DeleteResult>;
}) {
  const { params } = props;
  return (
    <DataTable
      entity="topic"
      columns={columns}
      rows={props.rows}
      total={props.total}
      page={props.page}
      pageSize={params.pageSize}
      sort={params.sort}
      dir={params.dir}
      q={params.q}
      sortable={["name", "subject", "questions", "created_at", "updated_at"]}
      filters={[{ key: "subject", label: "Subject", options: props.subjects }]}
      filterValues={params.filters}
      getRowId={(r) => r.id}
      editHref={(r) => `/admin/topics/${r.id}/edit`}
      onDelete={props.onDelete}
      newHref="/admin/topics/new"
      emptyDescription="Add a topic to a subject."
    />
  );
}
