import { Body, Controller, Get, Post, Req } from "@nestjs/common";
import { IsOptional, IsString, MinLength } from "class-validator";
import { Request } from "express";
import { Actor, CurrentUser } from "../common/request-context";
import { envelope, requestIdOf } from "../common/http";
import { SupportService } from "./support.service";

class CreateTicketDto {
  @IsString()
  @MinLength(3)
  subject!: string;
  @IsString()
  category!: string;
  @IsString()
  @MinLength(10)
  body!: string;
  @IsOptional()
  @IsString()
  order_id?: string;
}

@Controller("support")
export class SupportController {
  constructor(private readonly support: SupportService) {}

  @Post("tickets")
  async create(@CurrentUser() actor: Actor, @Body() body: CreateTicketDto, @Req() req: Request) {
    const ticket = await this.support.create(actor.userId, body.subject, body.category, body.body, body.order_id);
    return envelope({ id: ticket.id, status: ticket.status }, requestIdOf(req));
  }

  @Get("tickets")
  async list(@CurrentUser() actor: Actor, @Req() req: Request) {
    return envelope(await this.support.listMine(actor.userId), requestIdOf(req));
  }
}
