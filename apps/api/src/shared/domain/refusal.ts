import type { ErrorCode, ErrorValues } from '@ofix/shared'

/** The request was understood and refused. The code says why, in packages/shared/src/errors.ts. */
export class Refusal extends Error {
  constructor(
    readonly code: ErrorCode,
    readonly values: ErrorValues = {},
  ) {
    super(code)
  }
}
