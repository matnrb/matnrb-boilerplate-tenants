import { faker } from "@faker-js/faker";
import { testClient } from "@workspace/db";
import { expect, test } from "vitest";

const supabase = testClient;

test('users cannot see each other"s profiles', async () => {
  const u1 = await supabase.auth.signUp({
    email: faker.internet.email(),
    password: "pass123123!",
  });
  const u2 = await supabase.auth.signUp({
    email: faker.internet.email(),
    password: "pass123123!",
  });

  await supabase.auth.signInWithPassword({
    email: u1.data.user?.email ?? "",
    password: "pass123123!",
  });

  await supabase.auth.signInWithPassword({
    email: u2.data.user?.email ?? "",
    password: "pass123123!",
  });

  const { data: rows } = await supabase
    .from("users")
    .select()
    .eq("id", u1.data.user?.id ?? "");

  expect(u1).not.toBeNull();
  expect(u2).not.toBeNull();
  expect(rows?.length ?? 0).toBe(0);
});

test("users can see their own profiles", async () => {
  const u1 = await supabase.auth.signUp({
    email: faker.internet.email(),
    password: "pass123123!",
  });

  await supabase.auth.signInWithPassword({
    email: u1.data.user?.email ?? "",
    password: "pass123123!",
  });

  const { data: rows } = await supabase
    .from("users")
    .select()
    .eq("id", u1.data.user?.id ?? "");

  expect(rows?.length).toBeGreaterThanOrEqual(1);
});
