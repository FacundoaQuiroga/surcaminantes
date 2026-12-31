import {
  webpayCheckoutAllowed
} from '../../../app/utils/webpayPolicy.ts'

import { bookingBody, liveContext, getBookingSession, makeSession, fingerprint, prepareStorage, idempotencyKey, engineRequest, saveBooking } from '../../utils/liveBooking'

export default defineEventHandler(async (event) => {
  const context = liveContext(event, true)
  const body = await bookingBody(event)
  let session = getBookingSession(event)
  if (body.action === 'prepare') {
    if (!session && body.expected) throw createError({ statusCode: 409 })
    session ||= makeSession(event)
    const hash = fingerprint(session)
    if (body.expected && body.expected !== hash) throw createError({ statusCode: 409 })
    // Test storage before creating a reservation.
    await prepareStorage(session, context.slug).catch(() => { throw createError({ statusCode: 503 }) })
    return { fingerprint: hash }
  }
  if (body.action !== 'submit' || !session || body.expected !== fingerprint(session)) {
    throw createError({ statusCode: 409 })
  }
  const payload = body.payload
  const config = useRuntimeConfig(event)

  if (
    payload?.payment_method === 'webpay_plus' &&
    !webpayCheckoutAllowed(
      import.meta.dev,
      config.public.bookingWebpayEnabled,
      context.slug
    )
  ) {
    throw createError({ statusCode: 422 })
  }
  const key = idempotencyKey(session, payload?.tour_departure_id, body.intent)
  await prepareStorage(session, context.slug).catch(() => { throw createError({ statusCode: 503 }) })
  const data = await engineRequest(context, '/tour-reservations', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Idempotency-Key': key },
    body: JSON.stringify(payload)
  })
  const r = data?.reservation
  if (!r?.id || !r.currency || r.departure?.id !== payload.tour_departure_id) {
    throw createError({ statusCode: 502 })
  }
  await saveBooking(session, context.slug, r.experience?.id, r.id, data.access_token)
    .catch(() => { throw createError({ statusCode: 503 }) })
  // Force a status refresh; neither payment coordinates nor private token are retained in browser storage.
  return { data: {
    reservation: {
      id: r.id, status: r.status, currency: r.currency, total_amount: r.total_amount,
      deposit_percentage: r.deposit_percentage, amount_due_now: r.amount_due_now,
      balance_due: r.balance_due, expires_at: r.expires_at, guests: r.guests
    },
    can_transfer: false
  } }
})
