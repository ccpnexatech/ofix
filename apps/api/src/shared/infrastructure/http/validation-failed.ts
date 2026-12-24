/** The body or the query does not have the expected shape. "fields" says which ones, and why. */
export class ValidationFailed extends Error {
  constructor(readonly fields: Record<string, string[] | undefined>) {
    super('The request is invalid.')
  }
}
