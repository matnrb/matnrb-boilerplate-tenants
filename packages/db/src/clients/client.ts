import { createBrowserClient } from "@supabase/ssr";
import type { AppSupabaseClient } from "@workspace/db";

export function createClient(): AppSupabaseClient {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
  );
}
