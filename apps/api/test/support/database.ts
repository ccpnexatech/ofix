/** The second database of docker compose. The CI starts one just like it. */
export const testDatabaseUrl = (): string =>
  process.env.DATABASE_URL_TEST ?? 'postgresql://ofix:ofix@localhost:5433/ofix_test'
