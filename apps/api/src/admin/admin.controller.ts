import { Body, Controller, Get, Param, Patch, Post, Query, Req } from "@nestjs/common";
import { Request } from "express";
import { PERMISSIONS } from "@verifyme/shared";
import { Actor, CurrentUser } from "../common/request-context";
import { envelope, requestIdOf } from "../common/http";
import { RequirePermission, StaffOnly } from "../identity/auth.guard";
import { PrismaService } from "../prisma/prisma.service";
import { OrdersService } from "../orders/orders.service";
import { SupportService } from "../support/support.service";
import { WalletService } from "../wallet/wallet.service";
import { AuditService } from "../audit/audit.service";
import { RefundsService } from "../refunds/refunds.service";
import { Errors } from "../common/errors";
import { ProductStatus } from "@prisma/client";

@Controller("admin")
@StaffOnly()
export class AdminController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly orders: OrdersService,
    private readonly support: SupportService,
    private readonly wallet: WalletService,
    private readonly audit: AuditService,
    private readonly refunds: RefundsService,
  ) {}

  @Get("overview")
  async overview(@Req() req: Request) {
    const [users, orders, openTickets] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.order.groupBy({ by: ["status"], _count: true }),
      this.prisma.supportTicket.count({ where: { status: "open" } }),
    ]);
    return envelope({ users, orders, open_tickets: openTickets }, requestIdOf(req));
  }

  @Get("users")
  @RequirePermission(PERMISSIONS.USERS_READ)
  async users(@Req() req: Request) {
    const users = await this.prisma.user.findMany({
      include: { roles: { include: { role: true } }, wallets: true },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
    return envelope(users.map((u) => ({
      id: u.id,
      email: u.email,
      name: u.name,
      status: u.status,
      roles: u.roles.map((r) => r.role.name),
      created_at: u.createdAt,
    })), requestIdOf(req));
  }

  @Post("users/:id/restrict")
  @RequirePermission(PERMISSIONS.USERS_RESTRICT)
  async restrict(
    @Param("id") id: string,
    @Body() body: { reason: string },
    @CurrentUser() actor: Actor,
    @Req() req: Request,
  ) {
    if (!body.reason) throw Errors.validation("Reason is required.");
    await this.prisma.user.update({ where: { id }, data: { status: "restricted" } });
    await this.audit.write({
      actorType: "user",
      actorId: actor.userId,
      action: "user.restrict",
      targetType: "user",
      targetId: id,
      reason: body.reason,
    });
    return envelope({ status: "restricted" }, requestIdOf(req));
  }

  @Get("products")
  @RequirePermission(PERMISSIONS.PRODUCTS_READ)
  async products(@Req() req: Request) {
    const products = await this.prisma.product.findMany({ include: { provider: true, category: true } });
    return envelope(products, requestIdOf(req));
  }

  @Patch("products/:id/status")
  @RequirePermission(PERMISSIONS.PRODUCTS_WRITE)
  async setProductStatus(
    @Param("id") id: string,
    @Body() body: { status: ProductStatus; reason: string },
    @CurrentUser() actor: Actor,
    @Req() req: Request,
  ) {
    const product = await this.prisma.product.update({ where: { id }, data: { status: body.status } });
    await this.audit.write({
      actorType: "user",
      actorId: actor.userId,
      action: "product.status_change",
      targetType: "product",
      targetId: id,
      reason: body.reason,
      metadata: { status: body.status },
    });
    return envelope({ id: product.id, status: product.status }, requestIdOf(req));
  }

  @Get("providers")
  @RequirePermission(PERMISSIONS.PROVIDERS_READ)
  async providers(@Req() req: Request) {
    return envelope(await this.prisma.provider.findMany(), requestIdOf(req));
  }

  @Get("orders")
  @RequirePermission(PERMISSIONS.ORDERS_READ)
  async ordersList(@Query("status") status: string | undefined, @Req() req: Request) {
    const rows = await this.orders.adminList(status as never);
    return envelope(rows.map((o) => ({
      id: o.id,
      reference: o.publicReference,
      status: o.status,
      email: o.user.email,
      product: o.product.name,
      created_at: o.createdAt,
    })), requestIdOf(req));
  }

  @Get("payments")
  @RequirePermission(PERMISSIONS.PAYMENTS_READ)
  async payments(@Req() req: Request) {
    const intents = await this.prisma.paymentIntent.findMany({ orderBy: { createdAt: "desc" }, take: 100 });
    return envelope(intents, requestIdOf(req));
  }

  @Get("ledger")
  @RequirePermission(PERMISSIONS.LEDGER_READ)
  async ledger(@Req() req: Request) {
    const txns = await this.prisma.ledgerTransaction.findMany({
      include: { entries: true },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
    return envelope(txns, requestIdOf(req));
  }

  @Get("reconciliation")
  @RequirePermission(PERMISSIONS.LEDGER_READ)
  async reconciliation(@Query("userId") userId: string, @Req() req: Request) {
    if (!userId) throw Errors.validation("userId is required.");
    return envelope(await this.wallet.reconcileWallet(userId), requestIdOf(req));
  }

  @Post("refunds")
  @RequirePermission(PERMISSIONS.REFUNDS_APPROVE)
  async refund(@Body() body: { order_id: string; reason: string }, @CurrentUser() actor: Actor, @Req() req: Request) {
    const refund = await this.refunds.request(body.order_id, actor.userId, body.reason, actor.userId);
    return envelope({ id: refund.id, status: refund.status }, requestIdOf(req));
  }

  @Get("support")
  @RequirePermission(PERMISSIONS.SUPPORT_READ)
  async supportTickets(@Req() req: Request) {
    return envelope(await this.support.adminList(), requestIdOf(req));
  }

  @Get("audit-logs")
  @RequirePermission(PERMISSIONS.AUDIT_READ)
  async auditLogs(@Req() req: Request) {
    const logs = await this.prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 200 });
    return envelope(logs, requestIdOf(req));
  }
}
