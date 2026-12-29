import { MiddlewareConsumer, Module, NestModule } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { APP_GUARD } from "@nestjs/core";
import { ThrottlerGuard, ThrottlerModule } from "@nestjs/throttler";
import { randomUUID } from "crypto";
import { Request, Response, NextFunction } from "express";
import { PrismaService } from "./prisma/prisma.service";
import { AuditService } from "./audit/audit.service";
import { IdentityService } from "./identity/identity.service";
import { IdentityController } from "./identity/identity.controller";
import { AuthGuard } from "./identity/auth.guard";
import { WalletService } from "./wallet/wallet.service";
import { WalletController } from "./wallet/wallet.controller";
import { PaymentsService } from "./payments/payments.service";
import { PaymentsController } from "./payments/payments.controller";
import { CatalogueService } from "./catalogue/catalogue.service";
import { CatalogueController } from "./catalogue/catalogue.controller";
import { OrdersService } from "./orders/orders.service";
import { OrdersController } from "./orders/orders.controller";
import { SupportService } from "./support/support.service";
import { SupportController } from "./support/support.controller";
import { DeveloperService } from "./developer/developer.service";
import { DeveloperController } from "./developer/developer.controller";
import { RefundsService } from "./refunds/refunds.service";
import { AdminController } from "./admin/admin.controller";
import { HealthController } from "./health.controller";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 100 }]),
  ],
  controllers: [
    HealthController,
    IdentityController,
    WalletController,
    PaymentsController,
    CatalogueController,
    OrdersController,
    SupportController,
    DeveloperController,
    AdminController,
  ],
  providers: [
    PrismaService,
    AuditService,
    WalletService,
    IdentityService,
    PaymentsService,
    CatalogueService,
    OrdersService,
    SupportService,
    DeveloperService,
    RefundsService,
    { provide: APP_GUARD, useClass: AuthGuard },
    { provide: APP_GUARD, useClass: ThrottlerGuard },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply((req: Request, res: Response, next: NextFunction) => {
        const id = (req.headers["x-request-id"] as string) || `req_${randomUUID()}`;
        (req as Request & { requestId: string }).requestId = id;
        res.setHeader("X-Request-ID", id);
        next();
      })
      .forRoutes("*");
  }
}
