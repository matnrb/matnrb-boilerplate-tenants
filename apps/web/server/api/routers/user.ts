import { TRPCError, TRPCRouterRecord } from "@trpc/server";
import { protectedProcedure } from "../trpc";

export const userRouter = {
  // 🔹 ME
  me: protectedProcedure.query(async ({ ctx }) => {
    const isSuperUser = ctx.claims.isSuperUser;
    const activeOrgId = ctx.claims.orgId ?? null;
    let activeOrgName: string | null = null;
    let fullName: string | null = null;

    if (activeOrgId) {
      const { data: orgData, error: orgError } = await ctx.supabase
        .from("organizations")
        .select("name")
        .eq("id", activeOrgId)
        .single();

      if (orgError) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: orgError.message,
        });
      }

      activeOrgName = orgData?.name ?? null;
    }

    const { data: profileData, error: profileError } = await ctx.supabase
      .from("users")
      .select("full_name")
      .eq("id", ctx.user.id)
      .single();

    if (profileError) {
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: profileError.message,
      });
    }

    fullName = profileData?.full_name ?? null;

    return {
      id: ctx.user.id,
      email: ctx.user.email!,
      fullName,
      activeOrgId,
      activeOrgName,
      isSuperUser,
    };
  }),
  getInvites: protectedProcedure.query(async ({ ctx }) => {
    if (!ctx.user.email) {
      return [];
    }

    const { data: invites, error } = await ctx.supabase
      .from("org_invites")
      .select("id, token, role, expires_at, organizations(name)")
      .eq("email", ctx.user.email)
      .is("accepted_at", null)
      .gt("expires_at", new Date().toISOString())
      .order("created_at", { ascending: true });

    if (error) {
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: error.message,
      });
    }

    return (invites ?? []).map((invite) => ({
      id: invite.id,
      token: invite.token,
      role: invite.role,
      expiresAt: invite.expires_at,
      organizationName: invite.organizations?.name ?? null,
    }));
  }),
} satisfies TRPCRouterRecord;
