import type { CallHandler, ExecutionContext, NestInterceptor } from '@nestjs/common'
import { Observable } from 'rxjs'
import { runInCompany } from '../database/company-context.js'
import type { SignedRequest } from './access.js'

/** Runs the whole request inside the company of the person. No use case passes the company by hand. */
export class CompanyInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const { person } = context.switchToHttp().getRequest<SignedRequest>()
    if (!person) return next.handle()
    return new Observable((subscriber) =>
      runInCompany(person.companyId, () => next.handle().subscribe(subscriber)),
    )
  }
}
