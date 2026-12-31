import { bookingBody, liveContext, getBookingSession, readBookings, engineRequest } from '../../utils/liveBooking'

export default defineEventHandler(async (event) => {
  const context = liveContext(event)
  const body = await bookingBody(event)
  const experienceId = Number(body.experienceId)
  if (!Number.isSafeInteger(experienceId) || experienceId < 1) throw createError({ statusCode: 422 })
  const session = getBookingSession(event)
  if (!session) return { data: null, bookings: [] }
  const bookings = await readBookings(session, context.slug, experienceId)
  if (!bookings.length) return { data: null, bookings: [] }
  const stored = body.reservationId == null ? bookings[0]
    : bookings.find(item => item.id === Number(body.reservationId))
  if (!stored) throw createError({ statusCode: 404 })
  const data = await engineRequest(context, `/tour-reservations/${stored.id}`, {
    headers: { Authorization: `Bearer ${stored.token}` }
  })
  const r = data?.reservation
  const payment = data?.payment
  if (r?.id !== stored.id || Number(r?.experience?.id) !== experienceId || !payment) {
    throw createError({ statusCode: 502 })
  }
  const fields = ['account_holder', 'holder_document', 'bank_name', 'account_type', 'account_number'] as const
  const b = data.bank_transfer
  const bank = data.can_transfer === true && b && fields.every(key => typeof b[key] === 'string' && b[key].trim())
    ? { ...Object.fromEntries(fields.map(key => [key, b[key]])), receipt_email: typeof b.receipt_email === 'string' ? b.receipt_email : null }
    : null
  return {
    bookings: bookings.map(item => ({ id: item.id })),
    data: {
      reservation: {
        id: r.id, experience: { id: r.experience.id, name: r.experience.name },
        departure: { id: r.departure.id, departure_at: r.departure.departure_at },
        status: r.status, guests: r.guests, currency: r.currency, total_amount: r.total_amount,
        amount_due_now: r.amount_due_now, amount_paid: r.amount_paid, balance_due: r.balance_due, expires_at: r.expires_at
      },
      payment: {
        method: payment.method, status: payment.status, amount: payment.amount,
        receipt_received: payment.receipt_received === true,
        funds_verified: payment.funds_verified === true,
        retry_available: payment.retry_available === true,
        attempt_in_progress: payment.attempt_in_progress === true
      },
      bank_transfer: bank,
      can_transfer: bank !== null,
      can_pay_online: data.can_pay_online === true,
      reconciliation_required: payment.reconciliation_required === true
    }
  }
})
