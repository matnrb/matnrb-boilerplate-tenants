import { beforeEach, describe, expect, it, vi } from "vitest";

import { appRouter } from "@/server/api/root";
import { createCallerFactory } from "@/server/api/trpc";
import type { TRPCContext } from "@/server/api/trpc";

const createCaller = createCallerFactory(appRouter);

const baseUser = {
  id: "user-1",
  app_metadata: {},
  user_metadata: {},
  aud: "authenticated",
  created_at: new Date().toISOString(),
  email: "user@example.com",
};

const buildContext = (overrides: Partial<TRPCContext> = {}): TRPCContext =>
  ({
    supabase: {
      auth: {
        getUser: vi.fn(),
        getClaims: vi.fn(),
      },
      from: vi.fn(),
    },
    user: baseUser,
    claims: {
      orgId: null,
      orgRole: null,
      isSuperUser: false,
    },
    headers: new Headers(),
    ...overrides,
  }) as unknown as TRPCContext;

describe("org access", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("rejects org queries without active org", async () => {
    const caller = createCaller(buildContext());

    await expect(caller.org.getMemberships()).rejects.toMatchObject({
      code: "BAD_REQUEST",
      message: "Missing active organization id.",
    });
  });

  it("scopes org data to active org", async () => {
    const eq = vi.fn().mockReturnValue({
      order: vi.fn().mockResolvedValue({ data: [], error: null }),
    });
    const inMethod = vi.fn().mockResolvedValue({ data: [], error: null });
    const from = vi
      .fn()
      .mockImplementation((table: string) => {
        if (table === "org_memberships") {
          return {
            select: vi.fn().mockReturnValue({ eq }),
          };
        }
        if (table === "users") {
          return {
            select: vi.fn().mockReturnValue({ in: inMethod }),
          };
        }
        return {
          select: vi.fn(),
        };
      });

    const supabase = {
      auth: {
        getUser: vi.fn(),
        getClaims: vi.fn(),
      },
      from,
    } as unknown as TRPCContext["supabase"];

    const caller = createCaller(
      buildContext({
        claims: {
          orgId: "org-123",
          orgRole: "owner",
          isSuperUser: false,
        },
        supabase,
      }),
    );

    await expect(caller.org.getMemberships()).resolves.toEqual([]);
    expect(eq).toHaveBeenCalledWith("org_id", "org-123");
  });
});
