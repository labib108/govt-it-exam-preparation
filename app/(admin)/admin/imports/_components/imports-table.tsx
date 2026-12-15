"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { ConfirmDialog } from "@/shared/ui/confirm-dialog";
import { auditColumns, type AuditFields } from "@/shared/ui/audit-columns";
import { DataTable, type DeleteResult } from "@/shared/ui/data-table";
import type { ListParams } from "@/shared/utils/list-params";

type Row = {
  id: string;
  file_name: string;
  total_rows: number;
  imported_count: number;
  duplicate_count: number;
  status: "active" | "undone";
} & AuditFields;

export function ImportsTable(props: {
  rows: Row[];
  total: number;
  page: number;
  params: ListParams;
  onUndo: (prev: DeleteResult, formData: FormData) => Promise<DeleteResult>;
}) {
  const { params } = props;
  const router = useRouter();
  const [target, setTarget] = useState<Row | null>(null);
  const [pending, startTransition] = useTransition();

  const columns: ColumnDef<Row>[] = [
    { id: "file_name", header: "File", cell: ({ row }) => <span className="font-medium">{row.original.file_name}</span> },
    { id: "total_rows", header: "Rows", cell: ({ row }) => row.original.total_rows },
    { id: "imported_count", header: "Imported", cell: ({ row }) => row.original.imported_count },
    { id: "duplicate_count", header: "Duplicates", cell: ({ row }) => row.original.duplicate_count },
    {
      id: "status",
      header: "Status",
      cell: ({ row }) => <Badge variant={row.original.status === "active" ? "success" : "secondary"}>{row.original.status === "active" ? "Active" : "Undone"}</Badge>,
    },
    ...auditColumns<Row>(),
    {
      id: "undo",
      header: () => <span className="sr-only">Undo</span>,
      enableHiding: false,
      cell: ({ row }) =>
        row.original.status === "active" ? (
          <Button variant="secondary" size="sm" onClick={() => setTarget(row.original)} aria-label={`Undo import ${row.original.file_name}`}>
            Undo
          </Button>
        ) : null,
    },
  ];

  function undo(row: Row) {
    startTransition(async () => {
      const fd = new FormData();
      fd.set("id", row.id);
      fd.set("confirm", "on");
      const result = await props.onUndo({}, fd);
      setTarget(null);
      if (result.error) toast.error(result.error);
      else {
        toast.success(result.message ?? "Import undone.");
        router.refresh();
      }
    });
  }

  return (
    <>
      <DataTable
        entity="import"
        columns={columns}
        rows={props.rows}
        total={props.total}
        page={props.page}
        pageSize={params.pageSize}
        sort={params.sort}
        dir={params.dir}
        q={params.q}
        sortable={["file_name", "imported_count", "status", "created_at", "updated_at"]}
        filters={[
          {
            key: "status",
            label: "Status",
            options: [
              { value: "active", label: "Active" },
              { value: "undone", label: "Undone" },
            ],
          },
        ]}
        filterValues={params.filters}
        getRowId={(r) => r.id}
        newHref="/admin/imports/new"
        searchLabel="Search by file name"
        emptyDescription="Imported CSV files appear here."
      />
      <ConfirmDialog
        open={target !== null}
        onOpenChange={(o) => !o && !pending && setTarget(null)}
        title="Undo this import?"
        description={target ? `This removes the ${target.imported_count} question(s) added by ${target.file_name}. It is refused if any is already used in an exam.` : ""}
        confirmLabel="Undo import"
        pending={pending}
        onConfirm={() => target && undo(target)}
      />
    </>
  );
}
