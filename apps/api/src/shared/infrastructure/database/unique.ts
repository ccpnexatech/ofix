import { Prisma } from '@ofix/database'
import type { ErrorCode } from '@ofix/shared'
import { Refusal } from '../../domain/refusal.js'

/** Turns a repeated value, caught by the database, into the refusal the person understands. */
export async function refuseRepeated<T>(code: ErrorCode, work: Promise<T>): Promise<T> {
  try {
    return await work
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      throw new Refusal(code)
    }
    throw error
  }
}
