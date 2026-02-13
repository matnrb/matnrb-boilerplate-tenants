"use server";

import { z } from "zod";

import { createServerClient } from "@workspace/db";

export type LiveNoteResult =
  | { status: "success"; content: string }
  | { status: "error"; message: string };

export type LiveNoteSaveResult =
  | { status: "success" }
  | { status: "error"; message: string };

const userSchema = z.object({
  userId: z.string().min(1, "User id is required"),
});

const saveSchema = userSchema.extend({
  content: z.string(),
});

export async function getLiveNoteAction(
  input: { userId: string },
): Promise<LiveNoteResult> {
  const parsed = userSchema.safeParse(input);
  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.errors[0]?.message ?? "Invalid user",
    };
  }

  const supabase = await createServerClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user || user.id !== parsed.data.userId) {
    return { status: "error", message: "Unauthorized" };
  }

  const { data, error } = await supabase
    .from("live_notes")
    .select("content")
    .eq("user_id", parsed.data.userId)
    .maybeSingle();

  if (error) {
    return { status: "error", message: error.message };
  }

  return { status: "success", content: data?.content ?? "" };
}

export async function saveLiveNoteAction(
  input: { userId: string; content: string },
): Promise<LiveNoteSaveResult> {
  const parsed = saveSchema.safeParse(input);
  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.errors[0]?.message ?? "Invalid note content",
    };
  }

  const supabase = await createServerClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user || user.id !== parsed.data.userId) {
    return { status: "error", message: "Unauthorized" };
  }

  const { error } = await supabase.from("live_notes").upsert(
    {
      user_id: parsed.data.userId,
      content: parsed.data.content,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id" },
  );

  if (error) {
    return { status: "error", message: error.message };
  }

  return { status: "success" };
}
