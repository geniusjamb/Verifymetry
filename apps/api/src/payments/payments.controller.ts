import { Body, Controller, Get, Headers, Param, Post, RawBodyRequest, Req } from "@nestjs/common";
import { IsInt, Min } from "class-validator";
import { Request } from "express";
import { Actor, CurrentUser } from "../common/request-context";
import { envelope, requestIdOf } from "../common/http";
import { Errors } from "../common/errors";
import { Public } from "../identity/auth.guard";
import { PaymentsService } from "./payments.service";

class CreateIntentDto {
  @IsInt()
  @Min(1)
  amount_minor!: number;
}

@Controller()
export class PaymentsController {
  constructor(private readonly payments: PaymentsService) {}

  @Post("payments/intents")
  async create(
    @CurrentUser() actor: Actor,
    @Body() body: CreateIntentDto,
    @Headers("idempotency-key") idempotencyKey: string | undefined,
    @Req() req: Request,
  ) {
    if (!idempotencyKey) throw Errors.validation("Idempotency-Key header is required.");
    return envelope(await this.payments.createIntent(actor.userId, body.amount_minor, idempotencyKey), requestIdOf(req));
  }

  @Get("payments/intents/:id")
  async get(@Param("id") id: string, @CurrentUser() actor: Actor, @Req() req: Request) {
    const isStaff = actor.roles.some((r) => r !== "customer");
    return envelope(await this.payments.getIntent(id, actor.userId, isStaff), requestIdOf(req));
  }

  @Post("payments/sandbox/complete")
  async sandboxComplete(@Body() body: { intent_id: string }, @CurrentUser() actor: Actor, @Req() req: Request) {
    return envelope(await this.payments.completeSandbox(body.intent_id, actor.userId), requestIdOf(req));
  }

  @Public()
  @Post("webhooks/payments/:provider")
  async webhook(@Req() req: RawBodyRequest<Request>) {
    const raw = req.rawBody?.toString() || JSON.stringify(req.body);
    return this.payments.handleWebhook(req.headers as Record<string, string | string[] | undefined>, raw);
  }
}
