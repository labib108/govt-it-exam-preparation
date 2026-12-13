"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/shared/ui/button";
import { ConfirmDialog } from "@/shared/ui/confirm-dialog";
import { DataTable } from "@/shared/ui/data-table";

type Row = { id: string; name: string; status: string };
const rows: Row[] = [
  { id: "1", name: "Networking basics", status: "Active" },
  { id: "2", name: "Databases", status: "Draft" },
];
const columns: ColumnDef<Row>[] = [
  { id: "name", header: "Name", cell: ({ row }) => row.original.name },
  { id: "status", header: "Status", cell: ({ row }) => row.original.status },
];

export function ConfirmDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="destructive" onClick={() => setOpen(true)}>
        Open confirm dialog
      </Button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title="Delete 1 question?"
        description="This cannot be undone."
        onConfirm={() => {
          setOpen(false);
          toast.success("Deleted.");
        }}
      />
    </>
  );
}

export function ToastDemo() {
  return (
    <div className="flex gap-2">
      <Button variant="secondary" onClick={() => toast.success("Saved.")}>
        Success toast
      </Button>
      <Button variant="secondary" onClick={() => toast.error("Could not save.")}>
        Error toast
      </Button>
    </div>
  );
}

export function TableDemo({ empty = false }: { empty?: boolean }) {
  return (
    <DataTable
      entity="topic"
      columns={columns}
      rows={empty ? [] : rows}
      total={empty ? 0 : rows.length}
      page={1}
      pageSize={10}
      sort="name"
      dir="asc"
      q=""
      sortable={["name"]}
      getRowId={(r) => r.id}
      editHref={(r) => `/dev/components#${r.id}`}
      onDelete={async () => ({ message: "Demo only." })}
      newHref="/dev/components"
    />
  );
}
