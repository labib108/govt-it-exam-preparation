import { afterEach, describe, expect, it, vi } from "vitest";
import { publicEnv } from "./env";

afterEach(() => vi.unstubAllEnvs());

describe("publicEnv", () => {
  it("parses valid public variables and defaults the site url", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "http://127.0.0.1:54321");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "anon");
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
    expect(publicEnv().NEXT_PUBLIC_SITE_URL).toBe("http://localhost:3000");
  });

  it("throws when the Supabase url is missing", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "anon");
    expect(() => publicEnv()).toThrow();
  });

  it("never reads the service-role key", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "http://127.0.0.1:54321");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "anon");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "secret-value");
    expect(JSON.stringify(publicEnv())).not.toContain("secret-value");
  });
});
