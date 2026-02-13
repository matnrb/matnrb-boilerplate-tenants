import { TRPCRouterRecord, TRPCError } from "@trpc/server";

import { orgProcedure } from "@/server/api/trpc";

export const orgRouter = {
  getMemberships: orgProcedure.query(async ({ ctx }) => {
    const { data: memberships, error: membershipError } = await ctx.supabase
      .from("org_memberships")
      .select("user_id, role, created_at")
      .eq("org_id", ctx.org.id)
      .order("created_at", { ascending: true });

    if (membershipError) {
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: membershipError.message,
      });
    }

    const memberIds = memberships?.map((member) => member.user_id) ?? [];
    const { data: profiles, error: profileError } = memberIds.length
      ? await ctx.supabase
          .from("users")
          .select("id, full_name, email")
          .in("id", memberIds)
      : {
          data: [] as {
            id: string;
            full_name: string | null;
            email: string | null;
          }[],
          error: null,
        };

    if (profileError) {
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: profileError.message,
      });
    }

    const profileById = new Map(
      profiles.map((profile) => [
        profile.id,
        { name: profile.full_name, email: profile.email },
      ]),
    );

    return (memberships ?? []).map((member) => {
      const profile = profileById.get(member.user_id);
      const displayName =
        profile?.name?.trim() ||
        profile?.email?.trim() ||
        member.user_id.slice(0, 8);
      return {
        userId: member.user_id,
        role: member.role,
        joinedAt: member.created_at,
        displayName,
        email: profile?.email ?? null,
      };
    });
  }),
  getOpenInvites: orgProcedure.query(async ({ ctx }) => {
    const { data: invites, error } = await ctx.supabase
      .from("org_invites")
      .select("id, email, role, expires_at, created_at")
      .eq("org_id", ctx.org.id)
      .is("accepted_at", null)
      .order("created_at", { ascending: false });

    if (error) {
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: error.message,
      });
    }

    return (invites ?? []).map((invite) => ({
      id: invite.id,
      email: invite.email,
      role: invite.role,
      createdAt: invite.created_at,
      expiresAt: invite.expires_at,
    }));
  }),
} satisfies TRPCRouterRecord;
