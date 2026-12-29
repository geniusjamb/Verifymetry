import { CanActivate, ExecutionContext, Injectable, SetMetadata } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { Errors } from "../common/errors";
import { IdentityService } from "./identity.service";

export const IS_PUBLIC = "isPublic";
export const Public = () => SetMetadata(IS_PUBLIC, true);
export const PERMISSION_KEY = "permission";
export const RequirePermission = (permission: string) => SetMetadata(PERMISSION_KEY, permission);
export const STAFF_ONLY = "staffOnly";
export const StaffOnly = () => SetMetadata(STAFF_ONLY, true);
export const SCOPE_KEY = "apiKeyScope";
export const RequireScope = (scope: string) => SetMetadata(SCOPE_KEY, scope);

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly identity: IdentityService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext) {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC, [
      context.getHandler(),
      context.getClass(),
    ]);
    const request = context.switchToHttp().getRequest();
    const cookieToken = request.cookies?.vm_session as string | undefined;
    const actor =
      (await this.identity.resolveSession(cookieToken)) ||
      (await this.identity.resolveApiKey(request.headers.authorization as string | undefined));
    request.actor = actor;

    if (isPublic) return true;
    if (!actor) throw Errors.unauthenticated();

    const staffOnly = this.reflector.getAllAndOverride<boolean>(STAFF_ONLY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (staffOnly) {
      if (actor.authMethod === "api_key") throw Errors.forbidden("API keys cannot access staff endpoints.");
      const isStaff = actor.roles.some((r) => r !== "customer");
      if (!isStaff) throw Errors.forbidden();
      if (!actor.totpEnabled || !actor.mfaSatisfied) throw Errors.mfaRequired();
    }

    if (actor.authMethod === "api_key") {
      const requiredScope = this.reflector.getAllAndOverride<string>(SCOPE_KEY, [
        context.getHandler(),
        context.getClass(),
      ]);
      if (requiredScope && !actor.apiKeyScopes?.includes(requiredScope)) {
        throw Errors.forbidden("API key lacks required scope.");
      }
    }

    const permission = this.reflector.getAllAndOverride<string>(PERMISSION_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (permission && !actor.permissions.includes(permission) && !actor.roles.includes("admin")) {
      throw Errors.forbidden();
    }
    return true;
  }
}
