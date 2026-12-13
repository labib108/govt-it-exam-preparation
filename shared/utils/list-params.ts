/** URL-driven list state shared by every admin list page (pure, no framework code). */
export const DEFAULT_PAGE_SIZE = 10;
export const PAGE_SIZES = [10, 25, 50] as const;

export type ListParams = {
  q: string;
  page: number;
  pageSize: number;
  sort: string;
  dir: "asc" | "desc";
  filters: Record<string, string>;
};

type Raw = Record<string, string | string[] | undefined>;

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

/** Reads search params. Unknown sort keys and filter keys are dropped. */
export function parseListParams(
  raw: Raw,
  opts: { sorts: readonly string[]; defaultSort: string; defaultDir?: "asc" | "desc"; filters?: readonly string[] },
): ListParams {
  const page = Math.floor(Number(one(raw.page)));
  const size = Number(one(raw.size));
  const sort = opts.sorts.includes(one(raw.sort)) ? one(raw.sort) : opts.defaultSort;
  const dirRaw = one(raw.dir);
  const dir = dirRaw === "asc" || dirRaw === "desc" ? dirRaw : (opts.defaultDir ?? "asc");
  const filters: Record<string, string> = {};
  for (const key of opts.filters ?? []) {
    const value = one(raw[key]).slice(0, 100);
    if (value) filters[key] = value;
  }
  return {
    q: one(raw.q).trim().slice(0, 100),
    page: Number.isFinite(page) && page >= 1 ? page : 1,
    pageSize: (PAGE_SIZES as readonly number[]).includes(size) ? size : DEFAULT_PAGE_SIZE,
    sort,
    dir,
    filters,
  };
}

/** Search, filter, sort and slice an in-memory list (small tables only). */
export function applyListParams<T>(
  rows: T[],
  params: ListParams,
  cfg: {
    search: (row: T) => string;
    filters?: Record<string, (row: T, value: string) => boolean>;
    sorts: Record<string, (row: T) => string | number>;
  },
): { rows: T[]; total: number; page: number } {
  const q = params.q.toLowerCase();
  let list = q ? rows.filter((r) => cfg.search(r).toLowerCase().includes(q)) : rows;
  for (const [key, value] of Object.entries(params.filters)) {
    const test = cfg.filters?.[key];
    if (test) list = list.filter((r) => test(r, value));
  }
  const pick = cfg.sorts[params.sort];
  if (pick) {
    const sign = params.dir === "asc" ? 1 : -1;
    list = [...list].sort((a, b) => {
      const x = pick(a);
      const y = pick(b);
      if (typeof x === "number" && typeof y === "number") return (x - y) * sign;
      return String(x).localeCompare(String(y)) * sign;
    });
  }
  const total = list.length;
  const last = Math.max(1, Math.ceil(total / params.pageSize));
  const page = Math.min(params.page, last);
  return { rows: list.slice((page - 1) * params.pageSize, page * params.pageSize), total, page };
}

/** Page numbers to show, with null for a gap: 1 2 3 … 125. */
export function pageList(page: number, pages: number): (number | null)[] {
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);
  const wanted = new Set([1, 2, pages - 1, pages, page - 1, page, page + 1]);
  const sorted = [...wanted].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b);
  const out: (number | null)[] = [];
  sorted.forEach((n, i) => {
    if (i > 0 && n - sorted[i - 1] > 1) out.push(null);
    out.push(n);
  });
  return out;
}
