import { Controller, Get, Param, Req } from "@nestjs/common";
import { Request } from "express";
import { Public } from "../identity/auth.guard";
import { envelope, requestIdOf } from "../common/http";
import { CatalogueService } from "./catalogue.service";

@Controller("catalogue")
export class CatalogueController {
  constructor(private readonly catalogue: CatalogueService) {}

  @Public()
  @Get()
  async list(@Req() req: Request) {
    return envelope(await this.catalogue.listPublic(), requestIdOf(req));
  }

  @Public()
  @Get(":productId")
  async get(@Param("productId") productId: string, @Req() req: Request) {
    return envelope(await this.catalogue.get(productId), requestIdOf(req));
  }
}
