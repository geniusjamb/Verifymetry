import { Body, Controller, Get, Post, Req, Res } from "@nestjs/common";
import { IsEmail, IsOptional, IsString, MinLength } from "class-validator";
import { Request, Response } from "express";
import { Actor, CurrentUser } from "../common/request-context";
import { envelope, requestIdOf } from "../common/http";
import { Errors } from "../common/errors";
import { IdentityService } from "./identity.service";
import { Public } from "./auth.guard";
import { PrismaService } from "../prisma/prisma.service";
import { WalletService } from "../wallet/wallet.service";

class RegisterDto {
  @IsEmail()
  email!: string;
  @IsString()
  @MinLength(2)
  name!: string;
  @IsString()
  @MinLength(10)
  password!: string;
}

class LoginDto {
  @IsEmail()
  email!: string;
  @IsString()
  password!: string;
  @IsOptional()
  @IsString()
  totp?: string;
}

@Controller()
export class IdentityController {
  constructor(
    private readonly identity: IdentityService,
    private readonly prisma: PrismaService,
    private readonly wallet: WalletService,
  ) {}

  @Public()
  @Post("auth/register")
  async register(@Body() body: RegisterDto, @Res({ passthrough: true }) res: Response, @Req() req: Request) {
    const session = await this.identity.register(body.email, body.name, body.password);
    this.setCookie(res, session.token);
    return envelope({ status: "pending_verification" }, requestIdOf(req));
  }

  @Public()
  @Post("auth/login")
  async login(@Body() body: LoginDto, @Res({ passthrough: true }) res: Response, @Req() req: Request) {
    const session = await this.identity.login(body.email, body.password, body.totp);
    this.setCookie(res, session.token);
    return envelope({ status: "ok" }, requestIdOf(req));
  }

  @Post("auth/logout")
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const token = req.cookies?.vm_session as string | undefined;
    if (token) await this.identity.logout(token);
    res.clearCookie("vm_session");
    return envelope({ status: "ok" }, requestIdOf(req));
  }

  @Post("auth/verify-email")
  async verifyEmail(@CurrentUser() actor: Actor, @Req() req: Request) {
    if (!actor) throw Errors.unauthenticated();
    await this.identity.verifyEmail(actor.userId);
    return envelope({ status: "verified" }, requestIdOf(req));
  }

  @Get("me")
  async me(@CurrentUser() actor: Actor, @Req() req: Request) {
    if (!actor) throw Errors.unauthenticated();
    const wallet = await this.wallet.getBalance(actor.userId);
    const user = await this.prisma.user.findUniqueOrThrow({ where: { id: actor.userId } });
    return envelope(
      {
        id: user.id,
        email: user.email,
        name: user.name,
        status: user.status,
        email_verified: Boolean(user.emailVerifiedAt),
        roles: actor.roles,
        wallet,
      },
      requestIdOf(req),
    );
  }

  private setCookie(res: Response, token: string) {
    res.cookie("vm_session", token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.COOKIE_SECURE === "true",
      maxAge: 1000 * 60 * 60 * 24 * 7,
      path: "/",
    });
  }
}
