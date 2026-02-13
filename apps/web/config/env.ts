import { z } from "zod";

/**
 * Server-side environment variables.
 * These must NEVER be accessed directly via process.env outside this file.
 */
const serverEnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]),

  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string(),

  AI_GATEWAY_API_KEY: z.string(),
});

/**
 * Parse and validate environment variables at startup.
 * Fail fast if something is missing or invalid.
 */
export const env = serverEnvSchema.parse({
  NODE_ENV: process.env.NODE_ENV,
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  AI_GATEWAY_API_KEY: process.env.AI_GATEWAY_API_KEY,
});
