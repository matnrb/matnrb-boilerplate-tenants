"use server";

import { z } from "zod";

import { createServerClient } from "@workspace/db";

export type AuthActionResult =
  | { status: "success" }
  | { status: "error"; message: string };

const loginSchema = z.object({
  email: z.string().email("Valid email is required"),
  password: z.string().min(1, "Password is required"),
});

export async function loginAction(
  input: { email: string; password: string },
): Promise<AuthActionResult> {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.errors[0]?.message ?? "Invalid login details",
    };
  }

  const supabase = await createServerClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error) {
    return { status: "error", message: error.message };
  }

  return { status: "success" };
}

const signUpSchema = z.object({
  email: z.string().email("Valid email is required"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  emailRedirectTo: z.string().url("Valid redirect URL is required"),
});

export async function signUpAction(
  input: { email: string; password: string; emailRedirectTo: string },
): Promise<AuthActionResult> {
  const parsed = signUpSchema.safeParse(input);
  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.errors[0]?.message ?? "Invalid sign up details",
    };
  }

  const supabase = await createServerClient();
  const { error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      emailRedirectTo: parsed.data.emailRedirectTo,
    },
  });

  if (error) {
    return { status: "error", message: error.message };
  }

  return { status: "success" };
}

const resetPasswordSchema = z.object({
  email: z.string().email("Valid email is required"),
  redirectTo: z.string().url("Valid redirect URL is required"),
});

export async function requestPasswordResetAction(
  input: { email: string; redirectTo: string },
): Promise<AuthActionResult> {
  const parsed = resetPasswordSchema.safeParse(input);
  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.errors[0]?.message ?? "Invalid reset request",
    };
  }

  const supabase = await createServerClient();
  const { error } = await supabase.auth.resetPasswordForEmail(
    parsed.data.email,
    {
      redirectTo: parsed.data.redirectTo,
    },
  );

  if (error) {
    return { status: "error", message: error.message };
  }

  return { status: "success" };
}

const updatePasswordSchema = z.object({
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export async function updatePasswordAction(
  input: { password: string },
): Promise<AuthActionResult> {
  const parsed = updatePasswordSchema.safeParse(input);
  if (!parsed.success) {
    return {
      status: "error",
      message:
        parsed.error.errors[0]?.message ?? "Invalid password update request",
    };
  }

  const supabase = await createServerClient();
  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password,
  });

  if (error) {
    return { status: "error", message: error.message };
  }

  return { status: "success" };
}

export async function logoutAction(): Promise<AuthActionResult> {
  const supabase = await createServerClient();
  const { error } = await supabase.auth.signOut();

  if (error) {
    return { status: "error", message: error.message };
  }

  return { status: "success" };
}
