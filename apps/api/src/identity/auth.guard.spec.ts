import { ExecutionContext } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { AuthGuard, IS_PUBLIC, PERMISSION_KEY, SCOPE_KEY, STAFF_ONLY } from "./auth.guard";
import { IdentityService } from "./identity.service";
import { Actor } from "../common/request-context";

function makeContext(opts: {
  cookieToken?: string;
  authHeader?: string;
  metadata?: Record<string, unknown>;
}) {
  const request: Record<string, unknown> = {
    cookies: opts.cookieToken ? { vm_session: opts.cookieToken } : {},
    headers: opts.authHeader ? { authorization: opts.authHeader } : {},
  };
  const handler = () => undefined;
  const cls = class {};
  const ctx = {
    switchToHttp: () => ({ getRequest: () => request }),
    getHandler: () => handler,
    getClass: () => cls,
  } as unknown as ExecutionContext;
  const reflector = {
    getAllAndOverride: (key: string) => opts.metadata?.[key],
  } as unknown as Reflector;
  return { ctx, reflector, request };
}

function makeActor(overrides: Partial<Actor> = {}): Actor {
  return {
    userId: "user_1",
    email: "user@verifyme.local",
    name: "User",
    status: "active",
    roles: ["customer"],
    permissions: [],
    emailVerified: true,
    totpEnabled: false,
    mfaSatisfied: false,
    authMethod: "session",
    ...overrides,
  };
}

describe("AuthGuard", () => {
  it("allows @Public() routes without authentication", async () => {
    const identity = {
      resolveSession: jest.fn().mockResolvedValue(null),
      resolveApiKey: jest.fn().mockResolvedValue(null),
    } as unknown as IdentityService;
    const { ctx, reflector } = makeContext({ metadata: { [IS_PUBLIC]: true } });
    const guard = new AuthGuard(identity, reflector);
    await expect(guard.canActivate(ctx)).resolves.toBe(true);
  });

  it("rejects unauthenticated requests on protected routes", async () => {
    const identity = {
      resolveSession: jest.fn().mockResolvedValue(null),
      resolveApiKey: jest.fn().mockResolvedValue(null),
    } as unknown as IdentityService;
    const { ctx, reflector } = makeContext({});
    const guard = new AuthGuard(identity, reflector);
    await expect(guard.canActivate(ctx)).rejects.toMatchObject({ status: 401 });
  });

  it("rejects customer on @StaffOnly() routes", async () => {
    const identity = {
      resolveSession: jest.fn().mockResolvedValue(makeActor()),
      resolveApiKey: jest.fn().mockResolvedValue(null),
    } as unknown as IdentityService;
    const { ctx, reflector } = makeContext({ cookieToken: "tok", metadata: { [STAFF_ONLY]: true } });
    const guard = new AuthGuard(identity, reflector);
    await expect(guard.canActivate(ctx)).rejects.toMatchObject({ status: 403 });
  });

  it("rejects staff without MFA on @StaffOnly() routes", async () => {
    const identity = {
      resolveSession: jest.fn().mockResolvedValue(makeActor({ roles: ["support"], totpEnabled: false })),
      resolveApiKey: jest.fn().mockResolvedValue(null),
    } as unknown as IdentityService;
    const { ctx, reflector } = makeContext({ cookieToken: "tok", metadata: { [STAFF_ONLY]: true } });
    const guard = new AuthGuard(identity, reflector);
    await expect(guard.canActivate(ctx)).rejects.toMatchObject({ status: 403 });
  });

  it("rejects API keys on @StaffOnly() routes even for staff accounts", async () => {
    const identity = {
      resolveSession: jest.fn().mockResolvedValue(null),
      resolveApiKey: jest.fn().mockResolvedValue(
        makeActor({ roles: ["admin"], totpEnabled: true, mfaSatisfied: false, authMethod: "api_key", apiKeyScopes: ["orders:write"] }),
      ),
    } as unknown as IdentityService;
    const { ctx, reflector } = makeContext({ authHeader: "Bearer vm_test", metadata: { [STAFF_ONLY]: true } });
    const guard = new AuthGuard(identity, reflector);
    await expect(guard.canActivate(ctx)).rejects.toMatchObject({ status: 403 });
  });

  it("enforces @RequirePermission() for staff", async () => {
    const identity = {
      resolveSession: jest.fn().mockResolvedValue(
        makeActor({ roles: ["support"], permissions: ["orders:read"], totpEnabled: true, mfaSatisfied: true }),
      ),
      resolveApiKey: jest.fn().mockResolvedValue(null),
    } as unknown as IdentityService;
    const { ctx, reflector } = makeContext({
      cookieToken: "tok",
      metadata: { [STAFF_ONLY]: true, [PERMISSION_KEY]: "ledger:adjust" },
    });
    const guard = new AuthGuard(identity, reflector);
    await expect(guard.canActivate(ctx)).rejects.toMatchObject({ status: 403 });
  });

  it("enforces @RequireScope() for API keys", async () => {
    const identity = {
      resolveSession: jest.fn().mockResolvedValue(null),
      resolveApiKey: jest.fn().mockResolvedValue(
        makeActor({ authMethod: "api_key", apiKeyScopes: ["wallet:read"] }),
      ),
    } as unknown as IdentityService;
    const guard = new AuthGuard(identity, makeContext({ metadata: { [SCOPE_KEY]: "orders:write" } }).reflector);
    await expect(guard.canActivate(makeContext({ authHeader: "Bearer vm_123", metadata: { [SCOPE_KEY]: "orders:write" } }).ctx)).rejects.toMatchObject({
      status: 403,
    });

    const allowed = makeContext({ authHeader: "Bearer vm_123", metadata: { [SCOPE_KEY]: "wallet:read" } });
    await expect(new AuthGuard(identity, allowed.reflector).canActivate(allowed.ctx)).resolves.toBe(true);
  });
});
