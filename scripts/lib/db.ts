import { createClient, type PrismaClient } from '@ofix/database'
import { databaseUrl } from './env'

/** No company scope: these scripts work across companies on purpose (ADR-007). */
export const createDb = (): PrismaClient => createClient(databaseUrl())
