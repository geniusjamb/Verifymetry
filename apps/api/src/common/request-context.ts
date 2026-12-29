import { createParamDecorator, ExecutionContext } from "@nestjs/common";

export type Actor = {
  userId: string;
  email: string;
  name: string;
  status: string;
  roles: string[];
  permissions: string[];
  emailVerified: boolean;
  totpEnabled: boolean;
  mfaSatisfied: boolean;
  authMethod: "session" | "api_key";
  apiKeyScopes?: string[];
};

export const CurrentUser = createParamDecorator((_data: unknown, ctx: ExecutionContext): Actor => {
  const request = ctx.switchToHttp().getRequest();
  return request.actor;
});
