import { config } from "dotenv";

config({ path: ".env.local" });

// Local Supabase stack defaults (public demo keys printed by `supabase start`).
process.env.TEST_SUPABASE_URL ||= "http://127.0.0.1:54321";
process.env.TEST_SUPABASE_ANON_KEY ||=
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0";
process.env.TEST_SUPABASE_SERVICE_ROLE_KEY ||=
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImV4cCI6MTk4MzgxMjk5Nn0.EGIM96RAZx35lJzdJsyH-qQwv8Hdp7fsn3W0YpN81IU";

// Never run destructive tests against anything but a local stack.
if (!/^https?:\/\/(127\.0\.0\.1|localhost)[:/]/.test(process.env.TEST_SUPABASE_URL)) {
  throw new Error("Integration tests only run against a local Supabase stack.");
}
