import { createHash, createHmac, randomBytes } from 'node:crypto'
import { saveDemoBooking } from '../../utils/demoBookingStore'


export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event)

  if (
    !import.meta.dev ||
    config.public.bookingCompanySlug !== 'empresa-demo'
  ) {
    throw createError({ statusCode: 404 })
  }

  setResponseHeader(event, 'Cache-Control', 'no-store')

  const origin = getRequestHeader(event, 'origin')

  if (
    origin !== 'http://localhost:3000' &&
    origin !== 'http://127.0.0.1:3000'
  ) {
    throw createError({ statusCode: 403 })
  }

  const body = await readBody(event)

  const cookieName = 'sc_demo_booking_session'
  let session = getCookie(event, cookieName)

  if (session && !/^[a-f0-9]{64}$/.test(session)) {
    session = undefined
  }

  if (body.action === 'prepare') {
    if (!session) {
      if (body.expected) {
        throw createError({ statusCode: 409 })
      }

      session = randomBytes(32).toString('hex')

      setCookie(event, cookieName, session, {
        httpOnly: true,
        sameSite: 'strict',
        secure: false,
        path: '/api/booking-demo',
        maxAge: 60 * 60 * 24
      })
    }

    const fingerprint = createHash('sha256')
      .update(session)
      .digest('hex')

    if (body.expected && body.expected !== fingerprint) {
      throw createError({ statusCode: 409 })
    }

    return { fingerprint }
  }

  if (body.action !== 'submit' || !session) {
    throw createError({ statusCode: 409 })
  }

  const fingerprint = createHash('sha256')
    .update(session)
    .digest('hex')

  if (body.expected !== fingerprint) {
    throw createError({ statusCode: 409 })
  }

  const payload = body.payload

  const departureId = payload?.tour_departure_id

  if (
    !Number.isSafeInteger(departureId) ||
    departureId < 1
  ) {
    throw createError({ statusCode: 422 })
  }

  // Una clave estable por salida y sesión de prueba.
  const key = createHmac(
    'sha256',
    Buffer.from(session, 'hex')
  )
    .update(
      typeof body.intent === 'string' &&
      /^[a-f0-9]{64}$/.test(body.intent)
        ? `empresa-demo:intent:${body.intent}`
        : `empresa-demo:departure:${departureId}`
    )
    .digest('hex')

  const base = new URL(config.public.bookingApiBase)

  if (
    base.hostname === 'localhost' ||
    base.hostname === '127.0.0.1'
  ) {
    base.hostname = 'host.docker.internal'
  }

  if (
    base.protocol !== 'http:' ||
    base.hostname !== 'host.docker.internal'
  ) {
    throw createError({ statusCode: 503 })
  }

  const url =
    base.toString().replace(/\/+$/, '') +
    '/api/public/empresa-demo/tour-reservations'

  let response: Response

  try {
    response = await fetch(url, {
      method: 'POST',
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.timeout(25000),
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        'Idempotency-Key': key
      },
      body: JSON.stringify(payload)
    })
  } catch {
    throw createError({ statusCode: 502 })
  }

  if (!response.ok) {
    const status = [409, 422, 429].includes(response.status)
      ? response.status
      : 502

    throw createError({ statusCode: status })
  }

  const result = await response.json()
  const reservation = result.data?.reservation

  if (!reservation?.id || !reservation.currency) {
    throw createError({ statusCode: 502 })
  }

  await saveDemoBooking(
    session,
    Number(reservation.experience?.id),
    Number(reservation.id),
    result.data.access_token
  )

  // No entregar el token privado al navegador.
  return {
    data: {
      reservation: {
        id: reservation.id,
        status: reservation.status,
        currency: reservation.currency,
        total_amount: reservation.total_amount,
        deposit_percentage: reservation.deposit_percentage,
        amount_due_now: reservation.amount_due_now,
        balance_due: reservation.balance_due,
        expires_at: reservation.expires_at,
        guests: reservation.guests
      },
      can_transfer: result.data.can_transfer === true
    }
  }
})
