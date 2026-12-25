import { readDemoBookings } from '../../utils/demoBookingStore'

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

  const experienceId = Number(body.experienceId)

  if (
    !Number.isSafeInteger(experienceId) ||
    experienceId < 1
  ) {
    throw createError({ statusCode: 422 })
  }

  const session = getCookie(event, 'sc_demo_booking_session')

  if (!session || !/^[a-f0-9]{64}$/.test(session)) {
    return { data: null }
  }

  const bookings = await readDemoBookings(
    session,
    experienceId
  )

  if (!bookings.length) {
    return { data: null, bookings: [] }
  }

  const stored = body.reservationId == null
    ? bookings[0]
    : bookings.find(
        item => item.reservationId === Number(body.reservationId)
      )

  if (!stored) {
    throw createError({ statusCode: 404 })
  }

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

  const url = base.toString().replace(/\/+$/, '') +
    `/api/public/empresa-demo/tour-reservations/${stored.reservationId}`

  const response = await fetch(url, {
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.timeout(15000),
    headers: {
      Accept: 'application/json',
      Authorization: `Bearer ${stored.token}`
    }
  }).catch(() => {
    throw createError({ statusCode: 502 })
  })

  if (!response.ok) {
    throw createError({
      statusCode: response.status === 404 ? 404 : 502
    })
  }

  const result = await response.json()
  const r = result.data?.reservation

  const payment = result.data?.payment

  if (
    r?.id !== stored.reservationId ||
    Number(r?.experience?.id) !== experienceId ||
    !payment
  ) {
    throw createError({ statusCode: 502 })
  }

  return {
    bookings: bookings.map(item => ({
      id: item.reservationId
    })),
    data: {
      reservation: {
        id: r.id,
        experience: {
          id: r.experience.id,
          name: r.experience.name
        },
        departure: {
          id: r.departure.id,
          departure_at: r.departure.departure_at
        },
        status: r.status,
        guests: r.guests,
        currency: r.currency,
        total_amount: r.total_amount,
        amount_due_now: r.amount_due_now,
        amount_paid: r.amount_paid,
        balance_due: r.balance_due,
        expires_at: r.expires_at
      },
      payment: {
        method: payment.method,
        status: payment.status,
        amount: payment.amount,
        receipt_received: payment.receipt_received === true,
        funds_verified: payment.funds_verified === true
      }
    }
  }
})
