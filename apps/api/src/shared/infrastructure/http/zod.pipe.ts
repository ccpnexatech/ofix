import type { PipeTransform } from '@nestjs/common'
import { type ZodType, z } from 'zod'
import { ValidationFailed } from './validation-failed.js'

export class ZodPipe<Output> implements PipeTransform<unknown, Output> {
  constructor(private readonly schema: ZodType<Output>) {}

  transform(value: unknown): Output {
    const result = this.schema.safeParse(value)
    if (result.success) return result.data
    throw new ValidationFailed(z.flattenError(result.error).fieldErrors)
  }
}

const id = z.uuid()

/** Refuses what is not an id before it reaches the database. */
export class IdPipe implements PipeTransform<string, string> {
  transform(value: string): string {
    if (!id.safeParse(value).success) throw new ValidationFailed({ id: ['id'] })
    return value
  }
}
