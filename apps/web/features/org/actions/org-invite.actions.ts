"use server";

import { z } from "zod";

import { parseOrgClaims } from "@/server/tenant/tenant-claims";
import { createServerClient } from "@workspace/db";
import { randomUUID } from "crypto";

const acceptInviteSchema = z.object({
  token: z.string().trim().min(6, "Invite code is required"),
});

export type AcceptInviteResult =
  | { status: "success"; orgId: string }
  | { status: "error"; message: string };

export type CreateInviteResult =
  | {
      status: "success";
      token: string;
      email: string;
      role: string;
      expiresAt: string;
    }
  | { status: "error"; message: string };

export async function acceptInviteAction(
  formData: FormData,
): Promise<AcceptInviteResult> {
  const rawToken = formData.get("token");
  const parsed = acceptInviteSchema.safeParse({ token: rawToken });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.errors[0]?.message ?? "Invalid invite code",
    };
  }

  const supabase = await createServerClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user || !user.email) {
    return { status: "error", message: "You must be signed in." };
  }

  const { data: invite, error: inviteError } = await supabase
    .from("org_invites")
    .select("org_id, role, email, expires_at, accepted_at")
    .eq("token", parsed.data.token)
    .maybeSingle();

  if (inviteError || !invite) {
    return {
      status: "error",
      message: "Invite not found or already used.",
    };
  }

  if (invite.accepted_at) {
    return { status: "error", message: "Invite already accepted." };
  }

  if (invite.email.toLowerCase() !== user.email.toLowerCase()) {
    return { status: "error", message: "Invite does not match your account." };
  }

  const expiresAt = new Date(invite.expires_at);
  if (Number.isNaN(expiresAt.getTime()) || expiresAt <= new Date()) {
    return { status: "error", message: "Invite has expired." };
  }

  const acceptedAt = new Date().toISOString();
  const { error: updateInviteError } = await supabase
    .from("org_invites")
    .update({
      accepted_at: acceptedAt,
      accepted_by: user.id,
    })
    .eq("token", parsed.data.token);

  if (updateInviteError) {
    return { status: "error", message: updateInviteError.message };
  }

  const { error: membershipError } = await supabase
    .from("org_memberships")
    .upsert(
      {
        org_id: invite.org_id,
        user_id: user.id,
        role: invite.role,
      },
      { onConflict: "org_id,user_id", ignoreDuplicates: true },
    );

  if (membershipError) {
    return { status: "error", message: membershipError.message };
  }

  const { error: updateError } = await supabase.auth.updateUser({
    data: { active_org_id: invite.org_id },
  });

  if (updateError) {
    return { status: "error", message: updateError.message };
  }

  const { error: refreshError } = await supabase.auth.refreshSession();
  if (refreshError) {
    return { status: "error", message: refreshError.message };
  }

  return { status: "success", orgId: invite.org_id };
}

const createInviteSchema = z.object({
  email: z.string().email("Valid email is required"),
  role: z.enum(["member", "viewer", "admin"]),
});

export async function createInviteAction(
  formData: FormData
): Promise<CreateInviteResult> {
  const parsed = createInviteSchema.safeParse({
    email: formData.get("email"),
    role: formData.get("role"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.errors[0]?.message ?? "Invalid invite details",
    };
  }

  const supabase = await createServerClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const claims = parseOrgClaims(claimsData?.claims);
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return { status: "error", message: "You must be signed in." };
  }

  if (!claims.orgId) {
    return { status: "error", message: "Missing active organization." };
  }

  if (
    !claims.isSuperUser &&
    claims.orgRole !== "owner" &&
    claims.orgRole !== "admin"
  ) {
    return { status: "error", message: "You do not have access to invite." };
  }

  const token = randomUUID().replace(/-/g, "");
  const inviteEmail = parsed.data.email.toLowerCase();
  const expiresAt = new Date(
    Date.now() + 7 * 24 * 60 * 60 * 1000
  ).toISOString();

  const { error: inviteError } = await supabase.from("org_invites").insert({
    org_id: claims.orgId,
    email: inviteEmail,
    role: parsed.data.role,
    token,
    created_by: user.id,
    expires_at: expiresAt,
  });

  if (inviteError) {
    return { status: "error", message: inviteError.message };
  }

  return {
    status: "success",
    token,
    email: inviteEmail,
    role: parsed.data.role,
    expiresAt,
  };
}
