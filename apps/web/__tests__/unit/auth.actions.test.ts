import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  loginAction,
  logoutAction,
  requestPasswordResetAction,
  signUpAction,
  updatePasswordAction,
} from "../../features/auth";

const signInWithPassword = vi.fn();
const signUp = vi.fn();
const resetPasswordForEmail = vi.fn();
const updateUser = vi.fn();
const signOut = vi.fn();

vi.mock("@workspace/db", () => ({
  createServerClient: vi.fn(async () => ({
    auth: {
      signInWithPassword,
      signUp,
      resetPasswordForEmail,
      updateUser,
      signOut,
    },
  })),
}));

describe("auth actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    signInWithPassword.mockResolvedValue({ error: null });
    signUp.mockResolvedValue({ error: null });
    resetPasswordForEmail.mockResolvedValue({ error: null });
    updateUser.mockResolvedValue({ error: null });
    signOut.mockResolvedValue({ error: null });
  });

  it("loginAction returns validation error", async () => {
    const result = await loginAction({ email: "invalid", password: "" });
    expect(result).toEqual({ status: "error", message: "Valid email is required" });
  });

  it("loginAction returns supabase error", async () => {
    signInWithPassword.mockResolvedValue({ error: { message: "Invalid login" } });
    const result = await loginAction({ email: "a@b.com", password: "test" });
    expect(result).toEqual({ status: "error", message: "Invalid login" });
  });

  it("loginAction returns success", async () => {
    const result = await loginAction({ email: "a@b.com", password: "test" });
    expect(result).toEqual({ status: "success" });
  });

  it("signUpAction returns validation error", async () => {
    const result = await signUpAction({
      email: "invalid",
      password: "123",
      emailRedirectTo: "not-a-url",
    });
    expect(result).toEqual({ status: "error", message: "Valid email is required" });
  });

  it("signUpAction returns supabase error", async () => {
    signUp.mockResolvedValue({ error: { message: "Sign up failed" } });
    const result = await signUpAction({
      email: "a@b.com",
      password: "123456",
      emailRedirectTo: "https://example.com",
    });
    expect(result).toEqual({ status: "error", message: "Sign up failed" });
  });

  it("signUpAction returns success", async () => {
    const result = await signUpAction({
      email: "a@b.com",
      password: "123456",
      emailRedirectTo: "https://example.com",
    });
    expect(result).toEqual({ status: "success" });
  });

  it("requestPasswordResetAction returns validation error", async () => {
    const result = await requestPasswordResetAction({
      email: "invalid",
      redirectTo: "not-a-url",
    });
    expect(result).toEqual({ status: "error", message: "Valid email is required" });
  });

  it("requestPasswordResetAction returns supabase error", async () => {
    resetPasswordForEmail.mockResolvedValue({ error: { message: "Reset failed" } });
    const result = await requestPasswordResetAction({
      email: "a@b.com",
      redirectTo: "https://example.com",
    });
    expect(result).toEqual({ status: "error", message: "Reset failed" });
  });

  it("requestPasswordResetAction returns success", async () => {
    const result = await requestPasswordResetAction({
      email: "a@b.com",
      redirectTo: "https://example.com",
    });
    expect(result).toEqual({ status: "success" });
  });

  it("updatePasswordAction returns validation error", async () => {
    const result = await updatePasswordAction({ password: "123" });
    expect(result).toEqual({
      status: "error",
      message: "Password must be at least 6 characters",
    });
  });

  it("updatePasswordAction returns supabase error", async () => {
    updateUser.mockResolvedValue({ error: { message: "Update failed" } });
    const result = await updatePasswordAction({ password: "123456" });
    expect(result).toEqual({ status: "error", message: "Update failed" });
  });

  it("updatePasswordAction returns success", async () => {
    const result = await updatePasswordAction({ password: "123456" });
    expect(result).toEqual({ status: "success" });
  });

  it("logoutAction returns supabase error", async () => {
    signOut.mockResolvedValue({ error: { message: "Logout failed" } });
    const result = await logoutAction();
    expect(result).toEqual({ status: "error", message: "Logout failed" });
  });

  it("logoutAction returns success", async () => {
    const result = await logoutAction();
    expect(result).toEqual({ status: "success" });
  });
});
