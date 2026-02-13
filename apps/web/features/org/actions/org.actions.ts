"use server";

import { z } from "zod";

import { createServerClient } from "@workspace/db";

const createOrgSchema = z.object({
  name: z.string().trim().min(2, "Organization name is required").max(80),
});

export type CreateOrgResult =
  | { status: "success"; orgId: string }
  | { status: "error"; message: string };

export async function createOrganizationAction(
  formData: FormData,
): Promise<CreateOrgResult> {
  const rawName = formData.get("name");
  const parsed = createOrgSchema.safeParse({ name: rawName });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.errors[0]?.message ?? "Invalid organization name",
    };
  }

  const supabase = await createServerClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return { status: "error", message: "You must be signed in." };
  }

  const { data: organization, error: orgError } = await supabase
    .from("organizations")
    .insert({
      name: parsed.data.name,
      created_by: user.id,
    })
    .select("id")
    .single();

  if (orgError || !organization) {
    return {
      status: "error",
      message: orgError?.message ?? "Could not create organization",
    };
  }

  const { error: membershipError } = await supabase
    .from("org_memberships")
    .insert({
      org_id: organization.id,
      user_id: user.id,
      role: "owner",
    });

  if (membershipError) {
    return {
      status: "error",
      message: membershipError.message,
    };
  }

  const { error: updateError } = await supabase.auth.updateUser({
    data: { active_org_id: organization.id },
  });

  if (updateError) {
    return {
      status: "error",
      message: updateError.message,
    };
  }

  const { error: refreshError } = await supabase.auth.refreshSession();
  if (refreshError) {
    return { status: "error", message: refreshError.message };
  }

  return { status: "success", orgId: organization.id };
}
