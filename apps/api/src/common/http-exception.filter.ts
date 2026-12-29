import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from "@nestjs/common";
import { Request, Response } from "express";
import { ERROR_CODES } from "@verifyme/shared";
import { requestIdOf } from "./http";

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly log = new Logger("Exceptions");

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const res = ctx.getResponse<Response>();
    const req = ctx.getRequest<Request>();
    const requestId = requestIdOf(req);

    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const payload = exception.getResponse();
      if (typeof payload === "object" && payload && "error" in (payload as object)) {
        const error = (payload as { error: Record<string, unknown> }).error;
        return res.status(status).json({ error: { ...error, request_id: requestId } });
      }
      if (typeof payload === "object" && payload && "message" in (payload as object)) {
        const message = (payload as { message: string | string[] }).message;
        const fields = Array.isArray(message)
          ? message.map((m) => ({ field: "body", message: m }))
          : [];
        return res.status(status).json({
          error: {
            code: ERROR_CODES.VALIDATION_ERROR,
            message: Array.isArray(message) ? "Request fields are invalid." : message,
            request_id: requestId,
            fields,
          },
        });
      }
    }

    this.log.error(exception);
    return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
      error: {
        code: ERROR_CODES.INTERNAL_ERROR,
        message: "An unexpected error occurred.",
        request_id: requestId,
        fields: [],
      },
    });
  }
}
