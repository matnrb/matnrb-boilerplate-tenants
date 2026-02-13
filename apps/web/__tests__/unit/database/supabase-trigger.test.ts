import { testClient } from "@workspace/db";
import { beforeEach, expect, test } from "vitest";

const supabase = testClient;

beforeEach(async () => {
  await supabase.from("users").delete().neq("id", "");
});

test("sign up creates a public.users row via trigger", async () => {
  const email = `test-${Date.now()}@example.com`;
  const { data, error } = await supabase.auth.signUp({
    email,
    password: "Pass1234!",
  });

  expect(error).toBeNull();
  expect(data.user?.email).toBe(email);

  const { data: user } = await supabase
    .from("users")
    .select("*")
    .eq("id", data.user?.id ?? "")
    .single();

  expect(user).toBeTruthy();
});
