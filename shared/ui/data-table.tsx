"use client";

import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
  type VisibilityState,
} from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ArrowUpDown, Columns3, MoreHorizontal, RefreshCw, Search } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { PAGE_SIZES, pageList } from "@/shared/utils/list-params";
import { cn } from "@/shared/utils/cn";
import { Badge } from "./badge";
import { Button } from "./button";
import { Card } from "./card";
import { Checkbox } from "./checkbox";
import { ConfirmDialog } from "./confirm-dialog";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./dropdown-menu";
import { EmptyState } from "./empty-state";
import { Input } from "./input";
import { Pagination, PaginationContent, PaginationItem, PaginationLink } from "./pagination";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./select";
import { Skeleton } from "./skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./table";

export type TableFilter = { key: string; label: string; options: { value: string; label: string }[] };
export type DeleteResult = { error?: string; message?: string };
/** An extra item in a row's actions menu. `run` is a server action call; its message is shown as a toast. */
export type RowAction = { label: string; run: () => Promise<DeleteResult> };

type Props<T> = {
  /** Singular and plural names for messages, e.g. "question". */
  entity: string;
  columns: ColumnDef<T>[];
  rows: T[];
  total: number;
  page: number;
  pageSize: number;
  sort: string;
  dir: "asc" | "desc";
  q: string;
  /** Column ids the server can sort by. */
  sortable?: string[];
  filters?: TableFilter[];
  filterValues?: Record<string, string>;
  getRowId: (row: T) => string;
  editHref?: (row: T) => string;
  /** Extra row actions between Edit and Delete, e.g. Publish. */
  rowActions?: (row: T) => RowAction[];
  /** Present: rows get checkboxes, a Delete row action and bulk delete. */
  onDelete?: (ids: string[]) => Promise<DeleteResult>;
  newHref?: string;
  emptyTitle?: string;
  emptyDescription?: string;
  searchLabel?: string;
};

const ALL = "__all";

/** Server-driven table: search, filters, sort and page live in the URL; the server does the work. */
export function DataTable<T>(props: Props<T>) {
  const { entity, rows, total, page, pageSize, sort, dir, q, sortable = [], filters = [], filterValues = {} } = props;
  const router = useRouter();
  const pathname = usePathname();
  const search = useSearchParams();
  const [navigating, startNav] = useTransition();
  const [visibility, setVisibility] = useState<VisibilityState>({});
  const [selected, setSelected] = useState<Record<string, boolean>>({});
  const [confirm, setConfirm] = useState<string[] | null>(null);
  const [deleting, startDelete] = useTransition();
  const [refreshing, startRefresh] = useTransition();
  const [, startRowAction] = useTransition();
  const [draft, setDraft] = useState(q);

  const canDelete = Boolean(props.onDelete);
  const pages = Math.max(1, Math.ceil(total / pageSize));

  function href(changes: Record<string, string | null>) {
    const next = new URLSearchParams(search.toString());
    next.delete("saved");
    for (const [k, v] of Object.entries(changes)) {
      if (v === null || v === "") next.delete(k);
      else next.set(k, v);
    }
    if (!("page" in changes)) next.delete("page");
    const qs = next.toString();
    return qs ? `${pathname}?${qs}` : pathname;
  }
  const go = (changes: Record<string, string | null>) => startNav(() => router.push(href(changes), { scroll: false }));

  const columns: ColumnDef<T>[] = [
    ...(canDelete
      ? [
          {
            id: "_select",
            enableHiding: false,
            header: () => (
              <Checkbox
                aria-label="Select all rows on this page"
                checked={rows.length > 0 && rows.every((r) => selected[props.getRowId(r)])}
                onCheckedChange={(v) => setSelected(v === true ? Object.fromEntries(rows.map((r) => [props.getRowId(r), true])) : {})}
              />
            ),
            cell: ({ row }) => (
              <Checkbox
                aria-label={`Select row ${row.index + 1}`}
                checked={Boolean(selected[props.getRowId(row.original)])}
                onCheckedChange={(v) => setSelected((s) => ({ ...s, [props.getRowId(row.original)]: v === true }))}
              />
            ),
          } satisfies ColumnDef<T>,
        ]
      : []),
    ...props.columns,
    ...(props.editHref || props.rowActions || canDelete
      ? [
          {
            id: "_actions",
            enableHiding: false,
            header: () => <span className="sr-only">Actions</span>,
            cell: ({ row }) => (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" aria-label="Row actions">
                    <MoreHorizontal />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {props.editHref && (
                    <DropdownMenuItem asChild>
                      <Link href={props.editHref(row.original)}>Edit</Link>
                    </DropdownMenuItem>
                  )}
                  {props.rowActions?.(row.original).map((action) => (
                    <DropdownMenuItem key={action.label} onSelect={() => runRowAction(action)}>
                      {action.label}
                    </DropdownMenuItem>
                  ))}
                  {canDelete && (
                    <DropdownMenuItem
                      className="text-destructive focus:text-destructive"
                      onSelect={() => setConfirm([props.getRowId(row.original)])}
                    >
                      Delete
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            ),
          } satisfies ColumnDef<T>,
        ]
      : []),
  ];

  // TanStack Table returns unmemoizable functions; the compiler skips this component, which is fine.
  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data: rows,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getRowId: props.getRowId,
    manualPagination: true,
    manualSorting: true,
    manualFiltering: true,
    state: { columnVisibility: visibility },
    onColumnVisibilityChange: setVisibility,
  });

  const selectedIds = Object.keys(selected).filter((id) => selected[id]);
  const hasFilters = q !== "" || Object.keys(filterValues).length > 0;

  function runRowAction(action: RowAction) {
    startRowAction(async () => {
      const result = await action.run();
      if (result.error) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? "Done.");
      router.refresh();
    });
  }

  function runDelete(ids: string[]) {
    startDelete(async () => {
      const result = await props.onDelete!(ids);
      setConfirm(null);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? `Deleted ${ids.length} ${entity}${ids.length === 1 ? "" : "s"}.`);
      setSelected({});
      router.refresh();
    });
  }

  return (
    <Card className="gap-0 p-0">
      <div className="flex flex-col gap-3 p-4">
      <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
        <form
          role="search"
          className="flex flex-1 gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            go({ q: draft.trim() });
          }}
        >
          <div className="relative flex-1 lg:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <Input
              aria-label={props.searchLabel ?? `Search ${entity}s`}
              placeholder={props.searchLabel ?? `Search ${entity}s`}
              className="pl-9"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
            />
          </div>
          <Button type="submit" variant="secondary">
            Search
          </Button>
        </form>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary" aria-label={`${total} ${entity}s`}>
            {total} {entity}
            {total === 1 ? "" : "s"}
          </Badge>
          {filters.map((f) => (
            <FilterSelect
              key={f.key}
              filter={f}
              value={filterValues[f.key] ?? ""}
              onChange={(v) => go({ [f.key]: v === ALL ? null : v })}
            />
          ))}
          {hasFilters && (
            <Button
              variant="ghost"
              onClick={() => {
                setDraft("");
                go({ q: null, ...Object.fromEntries(filters.map((f) => [f.key, null])) });
              }}
            >
              Clear
            </Button>
          )}
          <Button
            variant="secondary"
            size="icon"
            aria-label={`Refresh ${entity}s`}
            title="Refresh"
            disabled={refreshing}
            onClick={() => startRefresh(() => router.refresh())}
          >
            <RefreshCw className={cn(refreshing && "animate-spin")} />
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="secondary">
                <Columns3 /> Columns
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Show columns</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {table
                .getAllLeafColumns()
                .filter((c) => c.getCanHide())
                .map((c) => (
                  <DropdownMenuCheckboxItem
                    key={c.id}
                    checked={c.getIsVisible()}
                    onCheckedChange={(v) => c.toggleVisibility(v === true)}
                    onSelect={(e) => e.preventDefault()}
                  >
                    {typeof c.columnDef.header === "string" ? c.columnDef.header : c.id}
                  </DropdownMenuCheckboxItem>
                ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {selectedIds.length > 0 && (
        <div role="status" className="flex items-center justify-between gap-2 rounded-md border border-border bg-primary-light px-3 py-2 text-sm">
          <span>{selectedIds.length} selected</span>
          <Button variant="destructive" size="sm" onClick={() => setConfirm(selectedIds)}>
            Delete selected
          </Button>
        </div>
      )}

      <div className={cn("-mx-4 border-y border-border bg-background", navigating && "opacity-60")} aria-busy={navigating}>
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((group) => (
              <TableRow key={group.id}>
                {group.headers.map((header) => {
                  const id = header.column.id;
                  const isSortable = sortable.includes(id);
                  const active = sort === id;
                  return (
                    <TableHead key={header.id} aria-sort={active ? (dir === "asc" ? "ascending" : "descending") : undefined}>
                      {header.isPlaceholder ? null : isSortable ? (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="-ml-3"
                          onClick={() => go({ sort: id, dir: active && dir === "asc" ? "desc" : "asc" })}
                        >
                          {flexRender(header.column.columnDef.header, header.getContext())}
                          {active ? dir === "asc" ? <ArrowUp /> : <ArrowDown /> : <ArrowUpDown className="opacity-50" />}
                        </Button>
                      ) : (
                        flexRender(header.column.columnDef.header, header.getContext())
                      )}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.map((row) => (
              <TableRow key={row.id} data-state={selected[row.id] ? "selected" : undefined}>
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {rows.length === 0 && (
          <EmptyState
            title={hasFilters ? `No ${entity}s match` : props.emptyTitle ?? `No ${entity}s yet`}
            description={hasFilters ? "Try a different search or clear the filters." : props.emptyDescription}
            action={
              !hasFilters && props.newHref ? (
                <Button asChild>
                  <Link href={props.newHref}>Add {entity}</Link>
                </Button>
              ) : undefined
            }
          />
        )}
      </div>

      <div className="flex flex-col items-center justify-between gap-3 text-sm text-muted-foreground sm:flex-row">
        <p>
          Showing {total === 0 ? "0" : `${(page - 1) * pageSize + 1}–${Math.min(page * pageSize, total)}`} of {total}
        </p>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2">
            Rows
            <Select value={String(pageSize)} onValueChange={(v) => go({ size: v })}>
              <SelectTrigger aria-label="Rows per page" className="w-20">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PAGE_SIZES.map((n) => (
                  <SelectItem key={n} value={String(n)}>
                    {n}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </label>
          <Pagination className="mx-0 w-auto">
            <PaginationContent>
              <PaginationItem>
                <PaginationLink
                  href={href({ page: String(page - 1) })}
                  aria-label="Previous page"
                  aria-disabled={page <= 1}
                  className={cn(page <= 1 && "pointer-events-none opacity-50")}
                  tabIndex={page <= 1 ? -1 : undefined}
                  size="default"
                >
                  Previous
                </PaginationLink>
              </PaginationItem>
              {pageList(page, pages).map((n, i) => (
                <PaginationItem key={n ?? `gap-${i}`} className={n !== null && n !== page ? "hidden sm:block" : undefined}>
                  {n === null ? (
                    <span aria-hidden className="px-1">
                      …
                    </span>
                  ) : (
                    <PaginationLink href={href({ page: String(n) })} isActive={n === page} aria-label={`Page ${n}`}>
                      {n}
                    </PaginationLink>
                  )}
                </PaginationItem>
              ))}
              <PaginationItem>
                <PaginationLink
                  href={href({ page: String(page + 1) })}
                  aria-label="Next page"
                  aria-disabled={page >= pages}
                  className={cn(page >= pages && "pointer-events-none opacity-50")}
                  tabIndex={page >= pages ? -1 : undefined}
                  size="default"
                >
                  Next
                </PaginationLink>
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      </div>

      </div>
      <ConfirmDialog
        open={confirm !== null}
        onOpenChange={(o) => !o && !deleting && setConfirm(null)}
        title={`Delete ${confirm?.length ?? 0} ${entity}${confirm?.length === 1 ? "" : "s"}?`}
        description="This cannot be undone."
        pending={deleting}
        onConfirm={() => confirm && runDelete(confirm)}
      />
    </Card>
  );
}

function FilterSelect({
  filter,
  value,
  onChange,
}: {
  filter: TableFilter;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <Select value={value || ALL} onValueChange={onChange}>
      <SelectTrigger aria-label={filter.label} className="w-auto min-w-36">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL}>{filter.label}: all</SelectItem>
        {filter.options.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

/** Loading placeholder for list pages (used by loading.tsx). */
export function TableSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div className="flex flex-col gap-3" aria-busy="true" aria-label="Loading">
      <Skeleton className="h-9 w-full max-w-sm" />
      <div className="flex flex-col gap-2 rounded-md border border-border p-3">
        {Array.from({ length: rows }, (_, i) => (
          <Skeleton key={i} className="h-8 w-full" />
        ))}
      </div>
    </div>
  );
}
