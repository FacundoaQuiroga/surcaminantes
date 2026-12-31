import {
  webpayCheckoutAllowed,
  webpayEnvironment,
  validWebpayRedirect
} from '../../../app/utils/webpayPolicy.ts'

import { bookingBody, liveContext, getBookingSession, readBookings, engineRequest } from '../../utils/liveBooking'

export default defineEventHandler(async (event) => {
  const context = liveContext(event)
  const body = await bookingBody(event)
  const config = useRuntimeConfig(event)

  if (body.action === 'start' && (
    !webpayCheckoutAllowed(
      import.meta.dev,
      config.public.bookingWebpayEnabled,
      context.slug
    ) ||
    String(config.public.bookingEnabled) !== 'true'
  )) {
    throw createError({ statusCode: 404 })
  }
  const session = getBookingSession(event)
  const experience = Number(body.experienceId)
  const reservation = Number(body.reservationId)
  if (!session || !Number.isSafeInteger(experience) || experience < 1 ||
      !Number.isSafeInteger(reservation) || reservation < 1 ||
      !['start', 'refresh'].includes(body.action)) throw createError({ statusCode: 404 })
  const stored = (await readBookings(session, context.slug, experience)).find(item => item.id === reservation)
  if (!stored) throw createError({ statusCode: 404 })
  const data = await engineRequest(context, `/tour-reservations/${stored.id}/webpay/${body.action}`, {
    method: 'POST', headers: { Authorization: `Bearer ${stored.token}` }
  })
  if (body.action === 'refresh') return { data: {} }
  if (!validWebpayRedirect(
    data,
    webpayEnvironment(import.meta.dev)
  )) {
    throw createError({ statusCode: 502 })
  }
  return { data: { url: data.url, method: 'POST', fields: { token_ws: data.fields.token_ws } } }
})
