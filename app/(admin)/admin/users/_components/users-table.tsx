"use client";

import type { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import { Button } from "@/shared/ui/button";
import { Badge } from "@/shared/ui/badge";
import { auditColumns } from "@/shared/ui/audit-columns";
import { DataTable } from "@/shared/ui/data-table";
import type { ListParams } from "@/shared/utils/list-params";

type Row = { id: string; name: string; role: "admin" | "student"; plan: "free" | "paid"; created_at: string; updated_at: string };

const columns: ColumnDef<Row>[] = [
  {
    id: "name",
    header: "Name",
    cell: ({ row }) => (
      <Link href={`/admin/users/${row.original.id}`} className="font-medium text-primary hover:underline">
        {row.original.name || "No name"}
      </Link>
    ),
  },
  { id: "role", header: "Role", cell: ({ row }) => <Badge variant={row.original.role === "admin" ? "info" : "outline"}>{row.original.role}</Badge> },
  { id: "plan", header: "Plan", cell: ({ row }) => <Badge variant={row.original.plan === "paid" ? "info" : "outline"}>{row.original.plan}</Badge> },
  ...auditColumns<Row>({ createdBy: false }),
  {
    id: "details",
    header: () => <span className="sr-only">Details</span>,
    cell: ({ row }) => (
      <Button asChild variant="outline" size="sm">
        <Link href={`/admin/users/${row.original.id}`} aria-label={`View details of ${row.original.name || "user"}`}>
          View details
        </Link>
      </Button>
    ),
  },
];

export function UsersTable(props: { rows: Row[]; total: number; page: number; params: ListParams }) {
  const { params } = props;
  return (
    <DataTable
      entity="user"
      columns={columns}
      rows={props.rows}
      total={props.total}
      page={props.page}
      pageSize={params.pageSize}
      sort={params.sort}
      dir={params.dir}
      q={params.q}
      sortable={["name", "role", "plan", "created_at", "updated_at"]}
      filters={[
        {
          key: "role",
          label: "Role",
          options: [
            { value: "student", label: "Student" },
            { value: "admin", label: "Admin" },
          ],
        },
        {
          key: "plan",
          label: "Plan",
          options: [
            { value: "free", label: "Free" },
            { value: "paid", label: "Paid" },
          ],
        },
      ]}
      filterValues={params.filters}
      getRowId={(r) => r.id}
      searchLabel="Search by name"
      emptyDescription="Users appear here after they sign up."
    />
  );
}
