import { z } from "zod";

const orgRoleSchema = z.enum(["owner", "admin", "member", "viewer", "system"]);

const rawClaimsSchema = z
  .object({
    org_id: z.string().uuid().nullable().optional(),
    org_role: orgRoleSchema.nullable().optional(),
    is_super_user: z.boolean().optional(),
  })
  .passthrough();

export type OrgRoleClaim = z.infer<typeof orgRoleSchema>;

export type OrgClaims = {
  orgId: string | null;
  orgRole: OrgRoleClaim | null;
  isSuperUser: boolean;
};

export function parseOrgClaims(claims: unknown): OrgClaims {
  const parsed = rawClaimsSchema.safeParse(claims);

  if (!parsed.success) {
    return {
      orgId: null,
      orgRole: null,
      isSuperUser: false,
    };
  }

  return {
    orgId: parsed.data.org_id ?? null,
    orgRole: parsed.data.org_role ?? null,
    isSuperUser: parsed.data.is_super_user ?? false,
  };
}
