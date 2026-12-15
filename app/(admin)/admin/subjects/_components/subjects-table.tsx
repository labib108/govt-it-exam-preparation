"use client";

import type { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import { auditColumns, type AuditFields } from "@/shared/ui/audit-columns";
import { DataTable, type DeleteResult } from "@/shared/ui/data-table";
import type { ListParams } from "@/shared/utils/list-params";

type Row = { id: string; name: string; sort_order: number; topics: number } & AuditFields;

const columns: ColumnDef<Row>[] = [
  {
    id: "name",
    header: "Name",
    cell: ({ row }) => (
      <Link href={`/admin/subjects/${row.original.id}/edit`} className="font-medium text-primary hover:underline">
        {row.original.name}
      </Link>
    ),
  },
  { id: "topics", header: "Topics", cell: ({ row }) => row.original.topics },
  { id: "sort_order", header: "Order", cell: ({ row }) => row.original.sort_order },
  ...auditColumns<Row>(),
];

export function SubjectsTable(props: {
  rows: Row[];
  total: number;
  page: number;
  params: ListParams;
  onDelete: (ids: string[]) => Promise<DeleteResult>;
}) {
  const { params } = props;
  return (
    <DataTable
      entity="subject"
      columns={columns}
      rows={props.rows}
      total={props.total}
      page={props.page}
      pageSize={params.pageSize}
      sort={params.sort}
      dir={params.dir}
      q={params.q}
      sortable={["name", "topics", "sort_order", "created_at", "updated_at"]}
      getRowId={(r) => r.id}
      editHref={(r) => `/admin/subjects/${r.id}/edit`}
      onDelete={props.onDelete}
      newHref="/admin/subjects/new"
      emptyDescription="Add a subject, then add topics to it."
    />
  );
}
