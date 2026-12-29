import { HttpException, HttpStatus } from "@nestjs/common";
import { ERROR_CODES, ErrorCode } from "@verifyme/shared";

export class ApiException extends HttpException {
  constructor(
    code: ErrorCode,
    message: string,
    status: HttpStatus,
    fields: { field: string; message: string }[] = [],
  ) {
    super({ error: { code, message, fields } }, status);
  }
}

export const Errors = {
  validation: (message: string, fields: { field: string; message: string }[] = []) =>
    new ApiException(ERROR_CODES.VALIDATION_ERROR, message, HttpStatus.BAD_REQUEST, fields),
  unauthenticated: () =>
    new ApiException(ERROR_CODES.UNAUTHENTICATED, "Authentication required.", HttpStatus.UNAUTHORIZED),
  forbidden: (message = "You do not have permission to perform this action.") =>
    new ApiException(ERROR_CODES.FORBIDDEN, message, HttpStatus.FORBIDDEN),
  notFound: (message = "Resource not found.") =>
    new ApiException(ERROR_CODES.RESOURCE_NOT_FOUND, message, HttpStatus.NOT_FOUND),
  idempotencyConflict: () =>
    new ApiException(
      ERROR_CODES.IDEMPOTENCY_CONFLICT,
      "This idempotency key was already used with a different request.",
      HttpStatus.CONFLICT,
    ),
  insufficientBalance: () =>
    new ApiException(
      ERROR_CODES.INSUFFICIENT_AVAILABLE_BALANCE,
      "Your available wallet balance is not enough for this order.",
      HttpStatus.CONFLICT,
    ),
  productUnavailable: () =>
    new ApiException(
      ERROR_CODES.PRODUCT_UNAVAILABLE,
      "This product is not available for purchase.",
      HttpStatus.CONFLICT,
    ),
  notCancellable: () =>
    new ApiException(
      ERROR_CODES.ORDER_NOT_CANCELLABLE,
      "This order cannot be cancelled in its current state.",
      HttpStatus.UNPROCESSABLE_ENTITY,
    ),
  restricted: () =>
    new ApiException(ERROR_CODES.ACCOUNT_RESTRICTED, "This account cannot place new orders.", HttpStatus.FORBIDDEN),
  emailUnverified: () =>
    new ApiException(ERROR_CODES.EMAIL_NOT_VERIFIED, "Verify your email before continuing.", HttpStatus.FORBIDDEN),
  mfaRequired: () =>
    new ApiException(ERROR_CODES.MFA_REQUIRED, "Staff accounts must complete MFA.", HttpStatus.FORBIDDEN),
};
