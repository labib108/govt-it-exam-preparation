import { Client } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

// Local stack default; setup.ts already refuses non-local Supabase URLs.
const DB_URL = process.env.TEST_DB_URL ?? "postgresql://postgres:postgres@127.0.0.1:54322/postgres";

let db: Client;
beforeAll(async () => {
  db = new Client({ connectionString: DB_URL });
  await db.connect();
});
afterAll(async () => {
  await db.end();
});

describe("RLS coverage", () => {
  it("enables RLS on every table in the public schema", async () => {
    const { rows } = await db.query(
      `select c.relname from pg_class c
       join pg_namespace n on n.oid = c.relnamespace
       where n.nspname = 'public' and c.relkind in ('r','p') and not c.relrowsecurity`,
    );
    expect(rows).toEqual([]);
  });

  it("gives every public table at least one policy", async () => {
    const { rows } = await db.query(
      `select c.relname from pg_class c
       join pg_namespace n on n.oid = c.relnamespace
       where n.nspname = 'public' and c.relkind in ('r','p')
         and not exists (select 1 from pg_policies p where p.schemaname = 'public' and p.tablename = c.relname)`,
    );
    expect(rows).toEqual([]);
  });

  it("gives anon no table privileges in the public schema", async () => {
    const { rows } = await db.query(
      `select table_name, privilege_type from information_schema.role_table_grants
       where table_schema = 'public' and grantee = 'anon'`,
    );
    expect(rows).toEqual([]);
  });
});
