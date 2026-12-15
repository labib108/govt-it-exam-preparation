import type { ColumnDef } from "@tanstack/react-table";

/** Who made a row and when. Every admin list row carries these three. */
export type AuditFields = { created_at: string; updated_at: string; created_by_name?: string | null };

const stamp = (iso: string) => iso.slice(0, 16).replace("T", " ");

/** Created at, Updated at and Created by columns, appended to every admin table. */
export function auditColumns<T extends AuditFields>(opts: { createdBy?: boolean } = {}): ColumnDef<T>[] {
  const columns: ColumnDef<T>[] = [
    { id: "created_at", header: "Created at", cell: ({ row }) => <span className="whitespace-nowrap">{stamp(row.original.created_at)}</span> },
    { id: "updated_at", header: "Updated at", cell: ({ row }) => <span className="whitespace-nowrap">{stamp(row.original.updated_at)}</span> },
  ];
  if (opts.createdBy !== false) {
    columns.push({
      id: "created_by",
      header: "Created by",
      cell: ({ row }) => row.original.created_by_name ?? <span className="text-muted-foreground">System</span>,
    });
  }
  return columns;
}
