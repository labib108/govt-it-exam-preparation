import { describe, expect, it } from "vitest";
import { applyListParams, pageList, parseListParams } from "./list-params";

const opts = { sorts: ["name", "n"], defaultSort: "name", filters: ["kind"] } as const;

describe("parseListParams", () => {
  it("uses safe defaults for empty input", () => {
    const p = parseListParams({}, opts);
    expect(p).toMatchObject({ q: "", page: 1, pageSize: 10, sort: "name", dir: "asc", filters: {} });
  });
  it("drops unknown sort keys and unknown sizes", () => {
    const p = parseListParams({ sort: "password", size: "9999", page: "-3", dir: "sideways" }, opts);
    expect(p).toMatchObject({ sort: "name", pageSize: 10, page: 1, dir: "asc" });
  });
  it("keeps only declared filters", () => {
    const p = parseListParams({ kind: "a", other: "b" }, opts);
    expect(p.filters).toEqual({ kind: "a" });
  });
});

describe("applyListParams", () => {
  const rows = Array.from({ length: 25 }, (_, i) => ({ name: `row ${i}`, n: i, kind: i % 2 ? "odd" : "even" }));
  const cfg = {
    search: (r: (typeof rows)[number]) => r.name,
    filters: { kind: (r: (typeof rows)[number], v: string) => r.kind === v },
    sorts: { name: (r: (typeof rows)[number]) => r.name, n: (r: (typeof rows)[number]) => r.n },
  };
  it("filters, sorts descending and paginates", () => {
    const params = parseListParams({ kind: "odd", sort: "n", dir: "desc", page: "2" }, opts);
    const out = applyListParams(rows, params, cfg);
    expect(out.total).toBe(12);
    expect(out.page).toBe(2);
    expect(out.rows.map((r) => r.n)).toEqual([3, 1]);
  });
  it("clamps a page past the end", () => {
    const params = parseListParams({ page: "99" }, opts);
    expect(applyListParams(rows, params, cfg).page).toBe(3);
  });
  it("searches case-insensitively", () => {
    const params = parseListParams({ q: "ROW 2" }, opts);
    expect(applyListParams(rows, params, cfg).total).toBe(6);
  });
});

describe("pageList", () => {
  it("lists every page when there are few", () => {
    expect(pageList(2, 5)).toEqual([1, 2, 3, 4, 5]);
  });
  it("adds gaps around the current page", () => {
    expect(pageList(1, 125)).toEqual([1, 2, null, 124, 125]);
    expect(pageList(50, 125)).toEqual([1, 2, null, 49, 50, 51, null, 124, 125]);
  });
});
