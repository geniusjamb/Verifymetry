import { Body, Controller, Get, Headers, Param, Post, Req } from "@nestjs/common";
import { IsObject, IsString } from "class-validator";
import { Request } from "express";
import { Actor, CurrentUser } from "../common/request-context";
import { envelope, requestIdOf } from "../common/http";
import { Errors } from "../common/errors";
import { RequireScope } from "../identity/auth.guard";
import { OrdersService } from "./orders.service";

class CreateOrderDto {
  @IsString()
  product_id!: string;
  @IsObject()
  input!: Record<string, unknown>;
}

@Controller("orders")
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}

  @Post()
  @RequireScope("orders:write")
  async create(
    @CurrentUser() actor: Actor,
    @Body() body: CreateOrderDto,
    @Headers("idempotency-key") idempotencyKey: string | undefined,
    @Req() req: Request,
  ) {
    if (!idempotencyKey) throw Errors.validation("Idempotency-Key header is required.");
    return envelope(await this.orders.create(actor.userId, body.product_id, body.input, idempotencyKey), requestIdOf(req));
  }

  @Get()
  @RequireScope("orders:read")
  async list(@CurrentUser() actor: Actor, @Req() req: Request) {
    return envelope(await this.orders.list(actor.userId), requestIdOf(req));
  }

  @Get(":orderId")
  @RequireScope("orders:read")
  async get(@Param("orderId") orderId: string, @CurrentUser() actor: Actor, @Req() req: Request) {
    const isStaff = actor.roles.some((r) => r !== "customer");
    return envelope(await this.orders.get(orderId, actor.userId, isStaff), requestIdOf(req));
  }

  @Post(":orderId/cancel")
  @RequireScope("orders:write")
  async cancel(@Param("orderId") orderId: string, @CurrentUser() actor: Actor, @Req() req: Request) {
    return envelope(await this.orders.requestCancel(orderId, actor.userId), requestIdOf(req));
  }
}
