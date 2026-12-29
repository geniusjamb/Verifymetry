import { Module } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { AuditService } from "../audit/audit.service";
import { WalletService } from "../wallet/wallet.service";
import { CatalogueService } from "../catalogue/catalogue.service";
import { OrdersService } from "../orders/orders.service";
import { OutboxProcessor } from "./outbox.processor";

@Module({
  providers: [PrismaService, AuditService, WalletService, CatalogueService, OrdersService, OutboxProcessor],
  exports: [OutboxProcessor, OrdersService, WalletService, PrismaService],
})
export class WorkerModule {}
