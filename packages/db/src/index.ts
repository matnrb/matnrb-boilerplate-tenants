import { SupabaseClient } from "@supabase/supabase-js";
import { Database } from "./types";

export type { Database } from "./types"; // 👈 hier deine DB-Types

export type { EmailOtpType } from "@supabase/supabase-js";
export { createClient } from "./clients/client";
export { testClient } from "./clients/client.test";
export { updateSession } from "./clients/proxy";
export { createServerClient } from "./clients/server";

export type { SupabaseClient, User } from "@supabase/supabase-js";
export type AppSupabaseClient = SupabaseClient<Database>;
