import { Body, Controller, Delete, Get, Param, Post, Req } from "@nestjs/common";
import { IsArray, IsOptional, IsString, MinLength } from "class-validator";
import { Request } from "express";
import { Actor, CurrentUser } from "../common/request-context";
import { envelope, requestIdOf } from "../common/http";
import { DeveloperService } from "./developer.service";

class CreateKeyDto {
  @IsString()
  @MinLength(2)
  name!: string;
  @IsOptional()
  @IsArray()
  scopes?: string[];
}

@Controller("developer")
export class DeveloperController {
  constructor(private readonly developer: DeveloperService) {}

  @Get("keys")
  async list(@CurrentUser() actor: Actor, @Req() req: Request) {
    return envelope(await this.developer.list(actor.userId), requestIdOf(req));
  }

  @Post("keys")
  async create(@CurrentUser() actor: Actor, @Body() body: CreateKeyDto, @Req() req: Request) {
    return envelope(await this.developer.create(actor.userId, body.name, body.scopes || []), requestIdOf(req));
  }

  @Delete("keys/:keyId")
  async revoke(@CurrentUser() actor: Actor, @Param("keyId") keyId: string, @Req() req: Request) {
    await this.developer.revoke(actor.userId, keyId);
    return envelope({ revoked: true }, requestIdOf(req));
  }

  @Get("usage")
  usage(@Req() req: Request) {
    return envelope({ requests_24h: 0, errors_24h: 0, rate_limit_hits: 0 }, requestIdOf(req));
  }
}
