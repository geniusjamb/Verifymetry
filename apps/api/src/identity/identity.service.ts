import { Injectable } from "@nestjs/common";
import { authenticator } from "otplib";
import { ROLES } from "@verifyme/shared";
import { PrismaService } from "../prisma/prisma.service";
import { AuditService } from "../audit/audit.service";
import { Errors } from "../common/errors";
import { hashPassword, normalizeEmail, randomToken, sha256, verifyPassword } from "../common/crypto";
import { stringArray } from "../common/json";
import { Actor } from "../common/request-context";
import { WalletService } from "../wallet/wallet.service";

const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7;

@Injectable()
export class IdentityService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    private readonly wallet: WalletService,
  ) {}

  async register(email: string, name: string, password: string) {
    const emailNormalized = normalizeEmail(email);
    const existing = await this.prisma.user.findUnique({ where: { emailNormalized } });
    if (existing) {
      throw Errors.validation("An account with this email already exists.", [
        { field: "email", message: "Email is already registered." },
      ]);
    }
    const passwordHash = await hashPassword(password);
    const customerRole = await this.prisma.role.findUniqueOrThrow({ where: { name: ROLES.CUSTOMER } });
    const user = await this.prisma.$transaction(async (tx) => {
      const created = await tx.user.create({
        data: {
          email,
          emailNormalized,
          name,
          passwordHash,
          status: "pending_verification",
          roles: { create: { roleId: customerRole.id } },
        },
      });
      await this.wallet.provisionAccounts(created.id, tx);
      return created;
    });
    await this.audit.write({
      actorType: "user",
      actorId: user.id,
      action: "user.register",
      targetType: "user",
      targetId: user.id,
    });
    return this.issueSession(user.id);
  }

  async login(email: string, password: string, totp?: string) {
    const user = await this.prisma.user.findUnique({
      where: { emailNormalized: normalizeEmail(email) },
      include: { roles: { include: { role: { include: { permissions: { include: { permission: true } } } } } } },
    });
    if (!user || !(await verifyPassword(user.passwordHash, password))) {
      throw Errors.unauthenticated();
    }
    const roles = user.roles.map((r) => r.role.name);
    const isStaff = roles.some((r) => r !== ROLES.CUSTOMER);
    if (isStaff) {
      if (!user.totpEnabledAt || !user.totpSecretEnc) {
        throw Errors.mfaRequired();
      }
      if (!totp || !authenticator.check(totp, user.totpSecretEnc)) {
        throw Errors.mfaRequired();
      }
    }
    return this.issueSession(user.id);
  }

  async logout(sessionToken: string) {
    await this.prisma.userSession.updateMany({
      where: { sessionHash: sha256(sessionToken), revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  async verifyEmail(userId: string) {
    await this.prisma.user.update({
      where: { id: userId },
      data: { emailVerifiedAt: new Date(), status: "active" },
    });
  }

  async resolveSession(sessionToken?: string): Promise<Actor | null> {
    if (!sessionToken) return null;
    const session = await this.prisma.userSession.findFirst({
      where: { sessionHash: sha256(sessionToken), revokedAt: null, expiresAt: { gt: new Date() } },
      include: {
        user: {
          include: { roles: { include: { role: { include: { permissions: { include: { permission: true } } } } } } },
        },
      },
    });
    if (!session) return null;
    return this.toActor(session.user, "session", true);
  }

  async resolveApiKey(header?: string): Promise<Actor | null> {
    if (!header?.startsWith("Bearer vm_")) return null;
    const raw = header.slice("Bearer ".length);
    const prefix = raw.slice(0, 12);
    const keys = await this.prisma.apiKey.findMany({
      where: { prefix, revokedAt: null },
      include: { user: { include: { roles: { include: { role: { include: { permissions: { include: { permission: true } } } } } } } } },
    });
    for (const key of keys) {
      if (sha256(raw) === key.secretHash) {
        await this.prisma.apiKey.update({ where: { id: key.id }, data: { lastUsedAt: new Date() } });
        return this.toActor(key.user, "api_key", false, stringArray(key.scopes));
      }
    }
    return null;
  }

  private toActor(
    user: {
      id: string;
      email: string;
      name: string;
      status: string;
      emailVerifiedAt: Date | null;
      totpEnabledAt: Date | null;
      roles: { role: { name: string; permissions: { permission: { permissionCode: string } }[] } }[];
    },
    authMethod: Actor["authMethod"],
    mfaSatisfied: boolean,
    apiKeyScopes?: string[],
  ): Actor {
    const roles = user.roles.map((r) => r.role.name);
    const permissions = [...new Set(user.roles.flatMap((r) => r.role.permissions.map((p) => p.permission.permissionCode)))];
    return {
      userId: user.id,
      email: user.email,
      name: user.name,
      status: user.status,
      roles,
      permissions,
      emailVerified: Boolean(user.emailVerifiedAt),
      totpEnabled: Boolean(user.totpEnabledAt),
      mfaSatisfied,
      authMethod,
      apiKeyScopes,
    };
  }

  private async issueSession(userId: string) {
    const token = randomToken();
    await this.prisma.userSession.create({
      data: {
        userId,
        sessionHash: sha256(token),
        expiresAt: new Date(Date.now() + SESSION_TTL_MS),
      },
    });
    return { token, expiresInSeconds: SESSION_TTL_MS / 1000 };
  }
}
