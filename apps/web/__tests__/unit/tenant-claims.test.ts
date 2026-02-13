import { describe, expect, it } from "vitest";

import { parseOrgClaims } from "../../server/tenant/tenant-claims";

describe("parseOrgClaims", () => {
  it("returns nulls for invalid claims", () => {
    expect(parseOrgClaims(null)).toEqual({
      orgId: null,
      orgRole: null,
      isSuperUser: false,
    });
  });

  it("maps valid claims", () => {
    expect(
      parseOrgClaims({
        org_id: "11111111-1111-1111-1111-111111111111",
        org_role: "admin",
        is_super_user: true,
      }),
    ).toEqual({
      orgId: "11111111-1111-1111-1111-111111111111",
      orgRole: "admin",
      isSuperUser: true,
    });
  });
});
