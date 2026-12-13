import Link from "next/link";
import type { ImportRecord } from "@/modules/catalog";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { EmptyState } from "@/shared/ui/empty-state";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/ui/table";

export function RecentImports({ rows }: { rows: ImportRecord[] }) {
  if (rows.length === 0) {
    return (
      <EmptyState
        title="No imports yet"
        description="Imported CSV files appear here."
        action={
          <Button asChild>
            <Link href="/admin/imports/new">New import</Link>
          </Button>
        }
      />
    );
  }
  return (
    <div className="rounded-md border border-border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>File</TableHead>
            <TableHead>Imported</TableHead>
            <TableHead>Duplicates</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Date</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((r) => (
            <TableRow key={r.id}>
              <TableCell className="font-medium">{r.file_name}</TableCell>
              <TableCell>{r.imported_count}</TableCell>
              <TableCell>{r.duplicate_count}</TableCell>
              <TableCell>
                <Badge variant={r.status === "active" ? "success" : "secondary"}>{r.status === "active" ? "Active" : "Undone"}</Badge>
              </TableCell>
              <TableCell>{r.created_at.slice(0, 10)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
