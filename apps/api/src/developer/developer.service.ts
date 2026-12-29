import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { Errors } from "../common/errors";
import { randomToken, sha256 } from "../common/crypto";
import { stringArray } from "../common/json";
import { AuditService } from "../audit/audit.service";

@Injectable()
export class DeveloperService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async list(userId: string) {
    const keys = await this.prisma.apiKey.findMany({ where: { userId }, orderBy: { createdAt: "desc" } });
    return keys.map((k) => ({
      id: k.id,
      name: k.name,
      prefix: k.prefix,
      scopes: stringArray(k.scopes),
      last_used_at: k.lastUsedAt,
      revoked_at: k.revokedAt,
      created_at: k.createdAt,
    }));
  }

  async create(userId: string, name: string, scopes: string[]) {
    const raw = `vm_${randomToken(24)}`;
    const key = await this.prisma.apiKey.create({
      data: {
        userId,
        name,
        prefix: raw.slice(0, 12),
        secretHash: sha256(raw),
        scopes: scopes.length ? scopes : ["orders:write", "wallet:read"],
      },
    });
    await this.audit.write({
      actorType: "user",
      actorId: userId,
      action: "api_key.create",
      targetType: "api_key",
      targetId: key.id,
    });
    return { id: key.id, prefix: key.prefix, secret: raw, scopes: stringArray(key.scopes) };
  }

  async revoke(userId: string, keyId: string) {
    const key = await this.prisma.apiKey.findFirst({ where: { id: keyId, userId } });
    if (!key) throw Errors.notFound();
    await this.prisma.apiKey.update({ where: { id: keyId }, data: { revokedAt: new Date() } });
    await this.audit.write({
      actorType: "user",
      actorId: userId,
      action: "api_key.revoke",
      targetType: "api_key",
      targetId: keyId,
    });
  }
}
