"use client";

import type { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import { Badge } from "@/shared/ui/badge";
import { auditColumns, type AuditFields } from "@/shared/ui/audit-columns";
import { DataTable, type DeleteResult } from "@/shared/ui/data-table";
import type { ListParams } from "@/shared/utils/list-params";

type Row = { id: string; title: string; slug: string; is_published: boolean } & AuditFields;

const columns: ColumnDef<Row>[] = [
  {
    id: "title",
    header: "Title",
    cell: ({ row }) => (
      <Link href={`/admin/notices/${row.original.id}/edit`} className="font-medium text-primary hover:underline">
        {row.original.title}
      </Link>
    ),
  },
  { id: "slug", header: "Web address", cell: ({ row }) => row.original.slug },
  {
    id: "status",
    header: "Status",
    cell: ({ row }) => <Badge variant={row.original.is_published ? "success" : "secondary"}>{row.original.is_published ? "Published" : "Draft"}</Badge>,
  },
  ...auditColumns<Row>(),
];

export function NoticesTable(props: {
  rows: Row[];
  total: number;
  page: number;
  params: ListParams;
  onDelete: (ids: string[]) => Promise<DeleteResult>;
}) {
  const { params } = props;
  return (
    <DataTable
      entity="notice"
      columns={columns}
      rows={props.rows}
      total={props.total}
      page={props.page}
      pageSize={params.pageSize}
      sort={params.sort}
      dir={params.dir}
      q={params.q}
      sortable={["title", "status", "created_at", "updated_at"]}
      filters={[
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
      editHref={(r) => `/admin/notices/${r.id}/edit`}
      onDelete={props.onDelete}
      newHref="/admin/notices/new"
      emptyDescription="Write a notice to show it on the public site."
    />
  );
}
