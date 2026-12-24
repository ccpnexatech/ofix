import { timingSafeEqual } from 'node:crypto'
import { Injectable } from '@nestjs/common'
import { ThrottlerGuard } from '@nestjs/throttler'
import { readEnvironment } from '../environment.js'
import type { SignedRequest } from './access.js'

function isWebsite(sent: string | undefined): boolean {
  const secret = readEnvironment().WEB_PROXY_SECRET
  if (!secret || sent?.length !== secret.length) return false
  return timingSafeEqual(Buffer.from(sent), Buffer.from(secret))
}

/**
 * ADR-016: the website calls the API for everyone from the same address. A signed person is counted
 * by who they are. Anyone else, by the address the website tells, trusted only with its secret.
 */
@Injectable()
export class RateGuard extends ThrottlerGuard {
  protected override async getTracker(request: SignedRequest): Promise<string> {
    if (request.person) return request.person.id
    const told = request.header('x-ofix-client-ip')
    return told && isWebsite(request.header('x-ofix-web')) ? told : (request.ip ?? 'unknown')
  }
}
