import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import { COOKIE_NAME } from "../shared/const";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(role: "admin" | "teacher" | "student" | "user" = "user"): {
  ctx: TrpcContext;
  clearedCookies: Array<{ name: string; options: Record<string, unknown> }>;
} {
  const clearedCookies: Array<{ name: string; options: Record<string, unknown> }> = [];

  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-user",
    email: "test@example.com",
    name: "Test User",
    loginMethod: "manus",
    role,
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: (name: string, options: Record<string, unknown>) => {
        clearedCookies.push({ name, options });
      },
    } as TrpcContext["res"],
  };

  return { ctx, clearedCookies };
}

describe("Authentication System", () => {
  describe("auth.me", () => {
    it("returns current user info", async () => {
      const { ctx } = createAuthContext("admin");
      const caller = appRouter.createCaller(ctx);

      const result = await caller.auth.me();

      expect(result).toEqual(ctx.user);
      expect(result?.role).toBe("admin");
    });
  });

  describe("auth.logout", () => {
    it("clears session cookie and returns success", async () => {
      const { ctx, clearedCookies } = createAuthContext("admin");
      const caller = appRouter.createCaller(ctx);

      const result = await caller.auth.logout();

      expect(result).toEqual({ success: true });
      expect(clearedCookies).toHaveLength(1);
      expect(clearedCookies[0]?.name).toBe(COOKIE_NAME);
      expect(clearedCookies[0]?.options.maxAge).toBe(-1);
    });
  });

  describe("Role-based access control", () => {
    it("allows admin to access admin procedures", async () => {
      const { ctx } = createAuthContext("admin");
      const caller = appRouter.createCaller(ctx);

      // This should not throw
      const result = await caller.students.list();
      expect(Array.isArray(result)).toBe(true);
    });

    it("prevents teacher from accessing admin procedures", async () => {
      const { ctx } = createAuthContext("teacher");
      const caller = appRouter.createCaller(ctx);

      try {
        await caller.students.list();
        expect.fail("Should have thrown FORBIDDEN error");
      } catch (error: any) {
        expect(error.code).toBe("FORBIDDEN");
      }
    });

    it("prevents student from accessing admin procedures", async () => {
      const { ctx } = createAuthContext("student");
      const caller = appRouter.createCaller(ctx);

      try {
        await caller.students.list();
        expect.fail("Should have thrown FORBIDDEN error");
      } catch (error: any) {
        expect(error.code).toBe("FORBIDDEN");
      }
    });

    it("allows teacher to access teacher procedures", async () => {
      const { ctx } = createAuthContext("teacher");
      const caller = appRouter.createCaller(ctx);

      // This should not throw
      const result = await caller.classes.list();
      expect(Array.isArray(result)).toBe(true);
    });

    it("allows admin to access teacher procedures", async () => {
      const { ctx } = createAuthContext("admin");
      const caller = appRouter.createCaller(ctx);

      // This should not throw
      const result = await caller.classes.list();
      expect(Array.isArray(result)).toBe(true);
    });
  });
});
