import { config } from "dotenv";

// Local Supabase keys only. Never point integration tests at production.
config({ path: ".env.local" });
