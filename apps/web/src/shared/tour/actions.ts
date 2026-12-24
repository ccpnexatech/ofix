'use server'

import { z } from 'zod'
import { request } from '../http/request'

/** Kept in the account, so it is not repeated on another device. */
export async function rememberTour(tourId: string): Promise<void> {
  await request('/users/me/tours', z.object({ completedTours: z.array(z.string()) }), {
    method: 'PATCH',
    body: { tourId },
  })
}
