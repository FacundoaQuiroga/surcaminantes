<script setup lang="ts">
import { startWebpayCheckout } from '~/utils/webpayCheckout'
import {
  webpayCheckoutAllowed,
  webpayEnvironment
} from '~/utils/webpayPolicy'
import { canStartWebpayPayment } from '~/utils/webpayRecovery'
const props = defineProps<{
  enabled: boolean
  experienceId: number
  whatsappHref: string
  standalone?: boolean
  initialReservationId?: number
  allowNew?: boolean
}>()

const lang = useState<'es' | 'en'>(
  'site-language',
  () => 'es'
)

const config = useRuntimeConfig()

const webpaySandbox = import.meta.dev
const webpayMode = webpayEnvironment(webpaySandbox)

const webpayEnabled = computed(() =>
  webpayCheckoutAllowed(
    webpaySandbox,
    config.public.bookingWebpayEnabled,
    config.public.bookingCompanySlug
  ) &&
  String(config.public.bookingEnabled) === 'true'
)
const demo = config.public.bookingCompanySlug === 'empresa-demo'
const bookingNamespace = demo ? 'sc-demo' : 'sc-live'
const statusEndpoint = demo ? '/api/booking-demo/status' : '/api/booking/status'

const t = (es: string, en: string) =>
  lang.value === 'en' ? en : es

interface BookingStatus {
  can_transfer?: boolean
  can_pay_online?: boolean
  reconciliation_required?: boolean
  bank_transfer?: {
    account_holder: string
    holder_document: string
    bank_name: string
    account_type: string
    account_number: string
    receipt_email: string | null
  } | null
  reservation: {
    id: number
    experience: { id: number, name: string }
    departure: { id: number, departure_at: string }
    status: string
    guests: number
    currency: string
    total_amount: number | string
    amount_due_now: number | string
    amount_paid: number | string
    balance_due: number | string
    expires_at: string | null
  }
  payment: {
    method: string
    status: string
    amount: number | string
    receipt_received: boolean
    funds_verified: boolean
    retry_available?: boolean
    attempt_in_progress?: boolean
  }
}

const record = ref<BookingStatus | null>(null)

const bookings = ref<Array<{ id: number }>>([])
const selectedId = ref<number | null>(
  props.initialReservationId ?? null
)
const showNew = ref(false)
const intentError = ref(false)

const intentStorageKey = computed(
  () => `${bookingNamespace}-new-intent:${props.experienceId}`
)

function startNewBooking() {
  if (props.allowNew === false) return
  intentError.value = false

  try {
    if (!sessionStorage.getItem(intentStorageKey.value)) {
      const bytes = crypto.getRandomValues(new Uint8Array(32))

      const intent = Array.from(
        bytes,
        byte => byte.toString(16).padStart(2, '0')
      ).join('')

      sessionStorage.setItem(intentStorageKey.value, intent)
    }

    showNew.value = true
  } catch {
    intentError.value = true
  }
}

function viewBookings() {
  showNew.value = false
  refresh()
}

function onBookingCreated(event: Event) {
  const detail = (event as CustomEvent).detail
  if (detail && detail.experienceId !== props.experienceId) return
  showNew.value = false
  selectedId.value = Number.isSafeInteger(detail?.reservationId) && detail.reservationId > 0
    ? detail.reservationId : null
  paymentError.value = detail?.paymentStartFailed === true
  refresh()
}
const loading = ref(true)
const failed = ref(false)
const now = ref(0)

let timer: ReturnType<typeof setInterval>
let requestId = 0
let recoveryActive = true

const reservation = computed(
  () => record.value?.reservation
)

const remaining = computed(() => {
  if (!reservation.value?.expires_at) return 0

  return Math.max(0, Math.ceil(
    (Date.parse(reservation.value.expires_at) - now.value) / 1000
  ))
})

const countdown = computed(() => {
  const seconds = remaining.value

  return [
    Math.floor(seconds / 3600),
    Math.floor((seconds % 3600) / 60),
    seconds % 60
  ].map(value => String(value).padStart(2, '0')).join(':')
})

const pending = computed(
  () => reservation.value?.status === 'pending'
)

const confirmed = computed(
  () => reservation.value?.status === 'confirmed'
)

const isBankTransfer = computed(
  () => record.value?.payment.method === 'bank_transfer'
)

const expired = computed(() =>
  reservation.value?.status === 'expired' ||
  (pending.value && !!reservation.value?.expires_at && remaining.value === 0)
)

const isWebpay = computed(() => record.value?.payment.method === 'webpay_plus')
const paying = ref(false)
const paymentError = ref(false)
const canPayWebpay = computed(() =>
  webpayEnabled.value &&
  isWebpay.value &&
  pending.value &&
  !expired.value &&
  !loading.value &&
  !failed.value &&
  !record.value?.reconciliation_required &&
  canStartWebpayPayment(
    record.value?.payment,
    record.value?.can_pay_online
  )
)

const webpayRetryAvailable = computed(() =>
  canPayWebpay.value &&
  record.value?.payment.retry_available === true
)

const webpayAttemptInProgress = computed(() =>
  isWebpay.value &&
  pending.value &&
  !expired.value &&
  record.value?.payment.attempt_in_progress === true
)

const cancelled = computed(() =>
  reservation.value?.status === 'cancelled'
)

async function webpayAction(action: 'start' | 'refresh') {
  if (demo || !isWebpay.value || !reservation.value || paying.value) return
  paying.value = true
  paymentError.value = false
  try {
    if (action === 'start') {
      if (!canPayWebpay.value) return
      await startWebpayCheckout(props.experienceId, reservation.value.id, {
        environment: webpayMode,
        shouldNavigate: () => recoveryActive
      })
    } else {
      await $fetch('/api/booking/webpay', {
        method: 'POST', body: { action, experienceId: props.experienceId, reservationId: reservation.value.id }
      })
      await refresh()
    }
  } catch {
    paymentError.value = true
    await refresh()
  } finally {
    paying.value = false
  }
}

const canSend = computed(() =>
  isBankTransfer.value &&
  pending.value &&
  !expired.value &&
  !failed.value &&
  record.value?.payment.status === 'pending' &&
  !record.value?.payment.receipt_received &&
  !record.value?.payment.funds_verified &&
  (demo || (record.value?.can_transfer === true && !!record.value?.bank_transfer))
)

const statusLabel = computed(() => {
  if (record.value?.reconciliation_required) return t('Pago en revisión', 'Payment under review')
  if (confirmed.value) return t('Confirmada', 'Confirmed')
  if (expired.value) return t('Vencida', 'Expired')

  if (reservation.value?.status === 'cancelled') {
    return t('Cancelada', 'Cancelled')
  }

  if (pending.value) {
    if (record.value?.payment.receipt_received) {
      return t('Comprobante recibido', 'Receipt received')
    }

    if (record.value?.payment.funds_verified) {
      return t('Pago verificado', 'Payment verified')
    }

    return t('Pendiente de confirmación', 'Awaiting confirmation')
  }

  return t('Consultar estado', 'Check status')
})

function money(value: number | string) {
  return new Intl.NumberFormat(
    lang.value === 'en' ? 'en-US' : 'es-CL',
    {
      style: 'currency',
      currency: reservation.value?.currency || 'CLP',
      currencyDisplay: 'code',
      maximumFractionDigits:
        reservation.value?.currency === 'CLP' ? 0 : 2
    }
  ).format(Number(value))
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat(
    lang.value === 'en' ? 'en-GB' : 'es-CL',
    {
      timeZone: 'America/Santiago',
      dateStyle: 'long',
      timeStyle: 'short'
    }
  ).format(new Date(value))
}

const receiptUrl = computed(() => {
  if (!reservation.value) return ''

  const url = new URL('https://wa.me/56967751739')
  const r = reservation.value

  url.searchParams.set('text', t(
    `Hola, Sur Caminantes. ${demo ? 'PRUEBA LOCAL. ' : ''}Adjunto comprobante de la reserva #${r.id}.`,
    `Hello, Sur Caminantes. ${demo ? 'LOCAL TEST. ' : ''}I am attaching the receipt for booking #${r.id}.`
  ))

  return url.toString()
})

async function selectBooking(event: Event) {
  const select = event.target as HTMLSelectElement
  const id = Number(select.value)

  if (!Number.isSafeInteger(id) || id < 1) return

  selectedId.value = id

  await refresh()
}

async function refresh() {
  if (!props.enabled) return

  const current = ++requestId
  const requestedId = selectedId.value

  loading.value = true
  failed.value = false

  try {
    const response = await fetch(
      statusEndpoint,
      {
        method: 'POST',
        credentials: 'same-origin',
        cache: 'no-store',
        signal: AbortSignal.timeout(30000),
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          experienceId: props.experienceId,
          reservationId: requestedId
        })
      }
    )

    if (!response.ok) throw new Error('Unavailable')

    const result = await response.json()

    if (current !== requestId) return

    if (record.value && !result.data) {
      throw new Error('Booking session unavailable')
    }

    if (
      requestedId !== null &&
      Number(result.data?.reservation?.id) !== requestedId
    ) {
      throw new Error('Unexpected reservation returned')
    }

    bookings.value = result.bookings || []
    record.value = result.data || null
    selectedId.value = record.value?.reservation.id || null
    now.value = Date.now()
  } catch {
    if (current === requestId) {
      failed.value = true
      selectedId.value = record.value?.reservation.id || null
    }
  } finally {
    if (current === requestId) loading.value = false
  }
}

onMounted(() => {
  now.value = Date.now()
  timer = setInterval(() => {
    now.value = Date.now()
  }, 1000)

  refresh()

  if (props.enabled && !props.standalone) {
    showNew.value =
      !!sessionStorage.getItem(intentStorageKey.value)
  }

  window.addEventListener('sc-booking-created', onBookingCreated)
})

onBeforeUnmount(() => {
  recoveryActive = false
  requestId++
  clearInterval(timer)
  window.removeEventListener('sc-booking-created', onBookingCreated)
})
</script>

<template>
  <template v-if="!enabled">
    <slot />
  </template>

  <div v-else class="recovery-panel">

    <template v-if="showNew && allowNew !== false && !loading && !failed">

      <button
        type="button"
        class="contact"
        @click="viewBookings"
      >
        ← {{ t('Volver a mis reservas', 'Back to my bookings') }}
      </button>

      <slot />

    </template>

    <template v-else-if="reservation">

      <div v-if="bookings.length > 1 && !standalone" class="booking-selector">
        <label for="my-booking-selector">
          {{ t('Mis reservas', 'My bookings') }}
        </label>

        <select
          id="my-booking-selector"
          :value="selectedId"
          :disabled="loading || paying"
          @change="selectBooking"
        >
          <option
            v-for="item in bookings"
            :key="item.id"
            :value="item.id"
          >
            {{ t('Reserva', 'Booking') }} #{{ item.id }}
          </option>
        </select>
      </div>

      <div class="recovery-heading">
        <h2>{{ t('Mi reserva', 'My booking') }} #{{ reservation.id }}</h2>

        <span
          class="status"
          :class="{ confirmed, expired }"
          role="status"
        >
          {{ statusLabel }}
        </span>
      </div>

      <div class="booking-summary">
        <strong>{{ reservation.experience.name }}</strong>
        <span>{{ formatDate(reservation.departure.departure_at) }}</span>
        <span>{{ reservation.guests }} {{
          reservation.guests === 1
            ? t('pasajero', 'guest')
            : t('pasajeros', 'guests')
        }}</span>
      </div>

      <p v-if="failed" class="warning" role="alert">
        {{ t(
          'No pudimos actualizar los datos. El estado mostrado corresponde a la última consulta.',
          'Unable to refresh your booking. The displayed status is from the last update.'
        ) }}
      </p>

      <dl class="booking-amounts">
        <div>
          <dt>{{ t('Total', 'Total') }}</dt>
          <dd>{{ money(reservation.total_amount) }}</dd>
        </div>
        <div>
          <dt>{{ t('Monto pagado', 'Amount paid') }}</dt>
          <dd>{{ money(reservation.amount_paid) }}</dd>
        </div>
        <div>
          <dt>{{ t('Saldo pendiente', 'Outstanding balance') }}</dt>
          <dd>{{
            cancelled || expired
              ? t('No aplica', 'Not applicable')
              : money(reservation.balance_due)
          }}</dd>
        </div>
      </dl>

      <div v-if="canSend || canPayWebpay" class="deposit">
        <span>{{ t('Anticipo requerido', 'Required deposit') }}</span>
        <strong>{{ money(reservation.amount_due_now) }}</strong>
      </div>

      <div v-if="pending && !expired && reservation.expires_at" class="countdown">
        <span>
          {{ t('Tiempo restante de reserva', 'Booking time remaining') }}
        </span>
        <strong>{{ countdown }}</strong>
        <small>
          {{ t('Vencimiento', 'Expires') }}:
          {{ formatDate(reservation.expires_at!) }}
        </small>
      </div>

      <p v-if="confirmed" class="success">
        {{ t(
          'Tu reserva está confirmada.',
          'Your booking is confirmed.'
        ) }}
      </p>

      <p v-if="expired" class="warning">
        {{ t(
          'El plazo de tu reserva ha vencido y el cupo ya no está retenido. Consulta la disponibilidad antes de reservar nuevamente.',
          'Your booking has expired and your spot is no longer held. Check availability before making another booking.'
        ) }}
      </p>

      <p v-if="cancelled" class="warning" role="status">
        {{ t(
          'Esta reserva está cancelada. No debes realizar nuevos pagos para esta reserva.',
          'This booking has been cancelled. Do not make any further payments for this booking.'
        ) }}
      </p>

      <template v-if="isWebpay">
        <h3>Webpay Plus</h3>

        <p
          v-if="expired && record?.payment.status === 'pending'"
          class="warning"
          role="status"
        >
          {{ t(
            'Tu intento anterior de pago aún no tiene un resultado definitivo. Si ingresaste los datos de tu tarjeta, actualiza el estado y contacta a nuestro equipo antes de realizar otro pago.',
            'Your previous payment attempt has no definitive result yet. If you entered your card details, refresh the status and contact our team before making another payment.'
          ) }}
        </p>

        <p v-if="webpaySandbox" class="warning">{{ t('Ambiente de pruebas. No utilices tarjetas reales.', 'Test environment. Do not use real cards.') }}</p>
        <p v-if="record?.reconciliation_required" class="warning">{{ t('El pago requiere revisión. No intentes pagar nuevamente.', 'Payment requires review. Do not try to pay again.') }}</p>
        <p
          v-if="webpayAttemptInProgress && !record?.reconciliation_required"
          class="warning"
          role="status"
        >
          {{ t(
            'Existe un intento de pago pendiente de verificación. Actualiza el estado de tu reserva antes de intentar pagar nuevamente.',
            'A payment attempt is awaiting verification. Refresh your booking status before attempting another payment.'
          ) }}
        </p>

        <p
          v-if="webpayRetryAvailable"
          class="warning"
          role="status"
        >
          {{ t(
            'Tu intento anterior terminó sin un pago autorizado. Puedes intentar nuevamente conservando tu reserva.',
            'Your previous attempt ended without an authorized payment. You can try again without creating another booking.'
          ) }}
        </p>

        <p
          v-if="pending && !expired && !loading && !failed && !canPayWebpay && !webpayAttemptInProgress && !record?.reconciliation_required"
          class="warning"
          role="status"
        >
          {{ t(
            'El pago no está disponible en este momento. Actualiza el estado de tu reserva o contacta a nuestro equipo.',
            'Payment is currently unavailable. Refresh your booking status or contact our team.'
          ) }}
        </p>

        <button
          v-if="canPayWebpay"
          type="button"
          class="refresh"
          :disabled="paying"
          @click="webpayAction('start')"
        >
          {{
            paying
              ? t('Procesando...', 'Processing...')
              : webpayRetryAvailable
                ? t('Volver a intentar el pago', 'Retry payment')
                : t('Continuar a Webpay', 'Continue to Webpay')
          }}
        </button>
        <p v-if="paymentError" class="warning" role="alert">{{ t('No pudimos continuar con Webpay. Tu reserva está guardada; actualiza el estado antes de continuar el pago.', 'Unable to continue with Webpay. Your booking is saved; refresh its status before continuing payment.') }}</p>
      </template>

      <template v-if="canSend">

        <h3>{{ t('Transferencia bancaria', 'Bank transfer') }}</h3>

        <div v-if="demo" class="bank-details">
          <span>{{ t('Titular', 'Account holder') }}</span>
          <strong>Sur Caminantes</strong>
          <span>{{ t('Banco', 'Bank') }}</span>
          <strong>{{ t('Por configurar', 'Not configured') }}</strong>
          <span>{{ t('Número de cuenta', 'Account number') }}</span>
          <strong>{{ t('Por configurar', 'Not configured') }}</strong>
        </div>

        <div v-else-if="record?.bank_transfer" class="bank-details">
          <span>{{ t('Titular', 'Account holder') }}</span>
          <strong>{{ record.bank_transfer.account_holder }}</strong>
          <span>{{ t('RUT del titular', 'Account holder tax ID') }}</span>
          <strong>{{ record.bank_transfer.holder_document }}</strong>
          <span>{{ t('Banco', 'Bank') }}</span>
          <strong>{{ record.bank_transfer.bank_name }}</strong>
          <span>{{ t('Tipo de cuenta', 'Account type') }}</span>
          <strong>{{ record.bank_transfer.account_type }}</strong>
          <span>{{ t('Número de cuenta', 'Account number') }}</span>
          <strong>{{ record.bank_transfer.account_number }}</strong>
          <template v-if="record.bank_transfer.receipt_email">
            <span>{{ t('Correo para comprobantes', 'Receipt email') }}</span>
            <strong>{{ record.bank_transfer.receipt_email }}</strong>
          </template>
        </div>

        <p v-if="!demo" class="warning">{{ t('Si ya transferiste, no repitas el pago. Envía tu comprobante con el número de reserva y espera nuestra verificación.', 'If you already paid, do not pay again. Send your receipt with the booking number and wait for verification.') }}</p>
        <p v-if="demo" class="warning">
          {{ t(
            'Datos ficticios. No realizar transferencias. Si ya transferiste, no repitas el pago.',
            'Test details only. Do not transfer money. If you already paid, do not pay again.'
          ) }}
        </p>

        <a
          :href="receiptUrl"
          class="whatsapp"
          target="_blank"
          rel="noopener noreferrer"
        >
          {{ t('Enviar comprobante por WhatsApp', 'Send receipt via WhatsApp') }}
        </a>

      </template>

      <p v-if="!demo && isBankTransfer && pending && !expired && !canSend && !record?.payment.receipt_received" class="warning">
        {{ t('No hay instrucciones de pago vigentes disponibles. Contacta al equipo antes de transferir.', 'Current payment instructions are unavailable. Contact us before paying.') }}
      </p>

      <button
        type="button"
        class="refresh"
        :disabled="loading || paying"
        @click="isWebpay && pending && record?.payment.status === 'pending' ? webpayAction('refresh') : refresh()"
      >
        {{ loading || paying
          ? t('Actualizando...', 'Refreshing...')
          : t('Actualizar estado de mi reserva', 'Refresh booking status') }}
      </button>

      <button
        v-if="!standalone && allowNew !== false"
        type="button"
        class="new-booking"
        :disabled="loading || failed || paying"
        @click="startNewBooking"
      >
        + {{ t('Realizar otra reserva', 'Make another booking') }}
      </button>

      <p v-if="intentError" class="warning" role="alert">
        {{ t(
          'No pudimos iniciar una nueva reserva. Revisa la configuración de tu navegador.',
          'Unable to start a new booking. Check your browser settings.'
        ) }}
      </p>

      <a
        :href="whatsappHref"
        target="_blank"
        rel="noopener noreferrer"
        class="contact"
      >
        {{ t('¿Dudas? Escríbenos por WhatsApp', 'Questions? Contact us on WhatsApp') }}
      </a>

    </template>

    <p v-else-if="loading" role="status">
      {{ t('Comprobando tu reserva...', 'Checking your booking...') }}
    </p>

    <template v-else-if="failed">
      <p class="warning" role="alert">
        {{ t(
          'No pudimos recuperar tu reserva. Intenta nuevamente.',
          'Unable to recover your booking. Please try again.'
        ) }}
      </p>

      <button class="refresh" type="button" @click="refresh">
        {{ t('Reintentar', 'Try again') }}
      </button>
    </template>

    <slot v-else />

  </div>
</template>

<style scoped>
.recovery-heading {
  display: grid;
  gap: 12px;
  margin-bottom: 16px;
}

.recovery-heading h2 {
  margin: 0;
  font-size: 24px;
}

.status {
  width: fit-content;
  padding: 7px 12px;
  border-radius: 24px;
  background: #f7edcc;
  color: #795624;
  font-size: 12px;
  font-weight: 700;
}

.status.confirmed,
.success {
  background: #e3eddf;
  color: #315b36;
}

.status.expired,
.warning {
  background: #f6e4da;
  color: #8b3020;
}

.booking-summary,
.deposit,
.countdown,
.bank-details {
  display: grid;
  gap: 8px;
  background: #f1e7d2;
  border-radius: 10px;
  padding: 16px;
  margin: 14px 0;
  font-size: 13px;
}

.booking-amounts {
  display: grid;
  gap: 12px;
  font-size: 13px;
  margin: 20px 0;
}

.booking-amounts div {
  display: flex;
  justify-content: space-between;
  gap: 10px;
}

.booking-amounts dd {
  margin: 0;
  font-weight: 800;
  text-align: right;
}

.deposit strong,
.countdown strong {
  font-size: 26px;
  font-variant-numeric: tabular-nums;
}

.countdown {
  text-align: center;
}

.countdown strong {
  color: #95621d;
}

.warning,
.success {
  padding: 12px;
  border-radius: 8px;
  font-size: 12px;
  line-height: 1.6;
}

.refresh,
.whatsapp,
.contact {
  box-sizing: border-box;
  display: block;
  width: 100%;
  padding: 15px 10px;
  margin-top: 12px;
  border-radius: 8px;
  border: 0;
  text-align: center;
  text-decoration: none;
  font: inherit;
  font-size: 12px;
  font-weight: 800;
  cursor: pointer;
}

.refresh {
  background: #e5a519;
  color: #39261f;
}

.refresh:disabled {
  opacity: .6;
}

.whatsapp {
  background: #198e51;
  color: white;
}

.contact {
  border: 1px solid #d9cdb7;
  color: #39261f;
}

.booking-selector {
  display: grid;
  gap: 8px;
  margin-bottom: 18px;
}

.booking-selector label {
  font-size: 13px;
  font-weight: 800;
}

.booking-selector select {
  width: 100%;
  min-height: 44px;
  border: 1px solid #d9cdb7;
  border-radius: 8px;
  background: white;
  color: #39261f;
  padding: 10px;
  font: inherit;
}

.new-booking {
  box-sizing: border-box;
  width: 100%;
  padding: 15px 10px;
  margin-top: 12px;
  border: 1px solid #39261f;
  border-radius: 8px;
  background: transparent;
  color: #39261f;
  font: inherit;
  font-size: 12px;
  font-weight: 800;
  cursor: pointer;
}

.new-booking:disabled {
  opacity: .5;
}

</style>
