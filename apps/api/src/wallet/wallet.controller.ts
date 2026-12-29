import { Controller, Get, Query, Req } from "@nestjs/common";
import { Request } from "express";
import { CurrentUser, Actor } from "../common/request-context";
import { envelope, requestIdOf } from "../common/http";
import { RequireScope } from "../identity/auth.guard";
import { WalletService } from "./wallet.service";

@Controller()
export class WalletController {
  constructor(private readonly wallet: WalletService) {}

  @Get("wallet")
  @RequireScope("wallet:read")
  async get(@CurrentUser() actor: Actor, @Req() req: Request) {
    return envelope(await this.wallet.getBalance(actor.userId), requestIdOf(req));
  }

  @Get("wallet/transactions")
  @RequireScope("wallet:read")
  async transactions(@CurrentUser() actor: Actor, @Query("cursor") cursor: string | undefined, @Req() req: Request) {
    return envelope(await this.wallet.listTransactions(actor.userId, cursor), requestIdOf(req));
  }
}
