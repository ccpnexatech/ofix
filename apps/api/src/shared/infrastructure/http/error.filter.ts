import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpException,
  Logger,
} from '@nestjs/common'
import {
  type ErrorCode,
  type ErrorValues,
  errorSentence,
  pickLocaleFromHeader,
  ruleOf,
  statusOf,
} from '@ofix/shared'
import type { Request, Response } from 'express'
import { Refusal } from '../../domain/refusal.js'
import { ValidationFailed } from './validation-failed.js'

interface Failure {
  code: ErrorCode
  values?: ErrorValues
  fields?: ValidationFailed['fields']
}

const HTTP_CODES: Record<number, ErrorCode> = {
  401: 'UNAUTHENTICATED',
  403: 'FORBIDDEN',
  404: 'NOT_FOUND',
  429: 'TOO_MANY_REQUESTS',
}

/** Every failure leaves with the same shape, in the language the client asked for. */
@Catch()
export class ErrorFilter implements ExceptionFilter<unknown> {
  private readonly logger = new Logger(ErrorFilter.name)

  catch(error: unknown, host: ArgumentsHost): void {
    const http = host.switchToHttp()
    const { code, values, fields } = this.describe(error)
    const locale = pickLocaleFromHeader(http.getRequest<Request>().header('accept-language'))
    const rule = ruleOf(code)
    const body = { code, message: errorSentence(code, locale, values), ...(rule ? { rule } : {}) }
    http
      .getResponse<Response>()
      .status(statusOf(code))
      .vary('Accept-Language')
      .set('Content-Language', locale)
      .json({ error: fields ? { ...body, fields } : body })
  }

  private describe(error: unknown): Failure {
    if (error instanceof Refusal) return { code: error.code, values: error.values }
    if (error instanceof ValidationFailed)
      return { code: 'VALIDATION_FAILED', fields: error.fields }
    if (error instanceof HttpException && error.getStatus() < 500) {
      return { code: HTTP_CODES[error.getStatus()] ?? 'BAD_REQUEST' }
    }
    // The details stay in the log. The client never sees them.
    this.logger.error(error instanceof Error ? error.stack : error)
    return { code: 'INTERNAL_ERROR' }
  }
}
