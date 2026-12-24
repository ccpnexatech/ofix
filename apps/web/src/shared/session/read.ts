import 'server-only'
import { meResponseSchema } from '@ofix/shared'
import { cache } from 'react'
import { load } from '../http/request'

/** Who is signed in. Asked once for each page, however many components need it. */
export const readSession = cache(() => load('/auth/me', meResponseSchema))
