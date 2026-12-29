import { Controller, Get } from "@nestjs/common";
import { Public } from "./identity/auth.guard";

@Controller()
export class HealthController {
  @Public()
  @Get("health")
  health() {
    return { status: "ok", service: "verifyme-api" };
  }
}
