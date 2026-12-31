<script setup lang="ts">
import { startWebpayCheckout } from '~/utils/webpayCheckout'
import {
  webpayCheckoutAllowed,
  webpayEnvironment
} from '~/utils/webpayPolicy'
import PhoneCountrySelect from '~/components/PhoneCountrySelect.vue'
import {
  getCountries,
  getCountryCallingCode,
  parsePhoneNumberFromString,
  type CountryCode
} from 'libphonenumber-js'
import type {
  BookingExperience,
  BookingDeparture
} from '~/composables/useBookingApi'

const props = defineProps<{
  experience: BookingExperience
  departure: BookingDeparture
  guests: number
}>()

const emit = defineEmits<{
  back: []
}>()

const config = useRuntimeConfig()

const lang = useState<'es' | 'en'>(
  'site-language',
  () => 'es'
)

const t = (es: string, en: string) =>
  lang.value === 'en' ? en : es

const guestName = ref('')
const guestEmail = ref('')

const guestPhone = ref('')
const phoneCountry = ref<CountryCode | ''>('CL')
const phoneError = ref(false)
const phoneFieldId = useId()

function countryFlag(code: string) {
  return String.fromCodePoint(
    ...code.split('').map(
      letter => 127397 + letter.charCodeAt(0)
    )
  )
}

const countryOptions = computed(() => {
  const locale = lang.value === 'en'
    ? 'en'
    : 'es'

  const names = new Intl.DisplayNames(
    [locale],
    { type: 'region' }
  )

  return getCountries()
    .filter(code => code !== 'IL')
    .map(code => ({
      code,
      flag: countryFlag(code),
      prefix: '+' + getCountryCallingCode(code),
      name: code === 'PS'
          ? (lang.value === 'en' ? 'Palestine' : 'Palestina')
          : (names.of(code) || code)
    }))
    .sort((a, b) => {
      if (a.code === 'CL') return -1
      if (b.code === 'CL') return 1
      return a.name.localeCompare(b.name, locale)
    })
})

watch([phoneCountry, guestPhone], () => {
  phoneError.value = false
})

const phonePlaceholder = computed(() => {
  if (!phoneCountry.value) {
    return '+1 555 123 4567'
  }

  return phoneCountry.value === 'CL'
    ? '9 1234 5678'
    : t('Número de teléfono', 'Phone number')
})

function normalizedPhone() {
  const raw = guestPhone.value.trim()

  if (!phoneCountry.value && !raw.startsWith('+')) {
    return null
  }

  const parsed = parsePhoneNumberFromString(raw, {
    defaultCountry: phoneCountry.value || undefined,
    extract: false
  })

  if (!parsed || !parsed.isPossible()) {
    return null
  }

  return parsed.number
}

function normalizePastedNumber() {
  if (!guestPhone.value.trim().startsWith('+')) return

  const parsed = parsePhoneNumberFromString(
    guestPhone.value.trim()
  )

  if (!parsed || !parsed.isPossible()) return

  if (
    parsed.country &&
    countryOptions.value.some(
      country => country.code === parsed.country
    )
  ) {
    phoneCountry.value = parsed.country
    guestPhone.value = parsed.nationalNumber
  } else {
    phoneCountry.value = ''
    guestPhone.value = parsed.number
  }
}


const passengers = reactive(
  Array.from({ length: props.guests }, () => ({
    first_name: '',
    last_name: '',
    document_type: 'rut',
    document_number: '',
    age: null as number | null
  }))
)

interface ReservationResult {
  id: number
  status: string
  currency: string
  total_amount: string
  deposit_percentage: number
  amount_due_now: string
  balance_due: string
  expires_at: string
  guests: number
}

const reservation = ref<ReservationResult | null>(null)
const submitting = ref(false)
let checkoutActive = true
const errorCode = ref('')
let attempt: { body: string } | null = null

const recoveredAttempt = ref(false)
const canTransfer = ref(false)

const bookingLive = computed(() =>
  config.public.bookingCompanySlug === 'sur-caminantes' &&
  String(config.public.bookingEnabled) === 'true'
)
const bookingEnabled = computed(() => demoEnabled.value || bookingLive.value)
const bookingNamespace = config.public.bookingCompanySlug === 'empresa-demo' ? 'sc-demo' : 'sc-live'
const bookingEndpoint = bookingNamespace === 'sc-demo' ? '/api/booking-demo/reservation' : '/api/booking/reservation'
const attemptStorageKey = `${bookingNamespace}-attempt:${props.departure.id}`

onMounted(() => {
  recoveredAttempt.value =
    !!sessionStorage.getItem(attemptStorageKey)
})

const locked = ref(false)
const paymentMethod = ref<'bank_transfer' | 'webpay_plus' | null>(null)
const webpaySandbox = import.meta.dev

const webpayMode = webpayEnvironment(webpaySandbox)

const webpayEnabled = computed(() =>
  webpayCheckoutAllowed(
    webpaySandbox,
    config.public.bookingWebpayEnabled,
    config.public.bookingCompanySlug
  )
)

const webpayAvailable = computed(() =>
  webpayEnabled.value &&
  bookingLive.value &&
  props.experience.webpay_available === true
)

const demoEnabled = computed(() =>
  import.meta.dev &&
  config.public.bookingCompanySlug === 'empresa-demo'
)

function fillDemo() {
  if (!demoEnabled.value || locked.value) return

  guestName.value = 'Cliente Ficticio'
  guestEmail.value = 'prueba@example.test'
  phoneCountry.value = 'CL'
  guestPhone.value = '900000000'

  passengers.forEach((person, index) => {
    person.first_name = 'Pasajero'
    person.last_name = 'Ficticio'
    person.document_type = 'passport'
    person.document_number = `TESTSC${index + 1}`
    person.age = 30
  })
}

function money(value: number | string, currency = 'CLP') {
  return new Intl.NumberFormat(
    lang.value === 'en' ? 'en-US' : 'es-CL',
    {
      style: 'currency',
      currency,
      currencyDisplay: 'code',
      maximumFractionDigits: currency === 'CLP' ? 0 : 2
    }
  ).format(Number(value))
}

function date(value: string) {
  return new Intl.DateTimeFormat(
    lang.value === 'en' ? 'en-GB' : 'es-CL',
    {
      timeZone: 'America/Santiago',
      dateStyle: 'long',
      timeStyle: 'short'
    }
  ).format(new Date(value))
}

const errorMessage = computed(() => {
  if (errorCode.value === '422') {
    return t(
      'No se pudo validar la reserva. Revisa los datos y la disponibilidad.',
      'Unable to validate the booking. Check your details and availability.'
    )
  }

  if (errorCode.value === '409') {
    return t(
      'Existe un conflicto con este intento de reserva. No inicies otra reserva sin consultar al equipo.',
      'There is a conflict with this booking attempt. Contact our team before starting another booking.'
    )
  }

  return t(
    'No pudimos confirmar la respuesta. Reintenta el mismo envío para evitar reservas duplicadas.',
    'We could not confirm the response. Retry the same request to avoid duplicate bookings.'
  )
})

const whatsappUrl = computed(() => {
  if (!reservation.value) return ''

  const r = reservation.value
  const message = t(
    [
      'Hola, Sur Caminantes.',
      ...(demoEnabled.value ? ['PRUEBA LOCAL — no corresponde a un pago real.'] : []),
      `Reserva: #${r.id}`,
      `Experiencia: ${props.experience.name}`,
      `Fecha: ${date(props.departure.departure_at)}`,
      `Pasajeros: ${r.guests}`,
      `Anticipo: ${money(r.amount_due_now, r.currency)}`,
      'Adjunto comprobante.'
    ].join('\n'),
    [
      'Hello, Sur Caminantes.',
      ...(demoEnabled.value ? ['LOCAL TEST — this is not a real payment.'] : []),
      `Booking: #${r.id}`,
      `Experience: ${props.experience.name}`,
      `Date: ${date(props.departure.departure_at)}`,
      `Guests: ${r.guests}`,
      `Deposit: ${money(r.amount_due_now, r.currency)}`,
      'I am attaching my payment receipt.'
    ].join('\n')
  )

  return 'https://wa.me/56967751739?text='
    + encodeURIComponent(message)
})

async function createBooking() {
  if (
    submitting.value ||
    reservation.value ||
    !bookingEnabled.value ||
    (!attempt && webpayAvailable.value && !paymentMethod.value)
  ) return

  errorCode.value = ''

  if (!attempt) {
    const invalidRut = passengers.findIndex(
      person =>
        person.document_type === 'rut' &&
        !isValidRut(person.document_number)
    )

    if (invalidRut !== -1) {
      rutTouched.add(invalidRut)

      await nextTick()

      const field = formElement.value
        ?.querySelector<HTMLInputElement>(
          `[name="passenger-${invalidRut}-document-number"]`
        )

      field?.focus({ preventScroll: true })
      field?.scrollIntoView({
        behavior: 'smooth',
        block: 'center'
      })

      return
    }

    const internationalPhone = normalizedPhone()

    if (!internationalPhone) {
      phoneError.value = true
      return
    }

    attempt = {
      body: JSON.stringify({
        tour_departure_id: props.departure.id,
        guest_name: guestName.value.trim(),
        guest_email: guestEmail.value.trim(),
        guest_phone: internationalPhone,
        guests: props.guests,
        ...(webpayAvailable.value && paymentMethod.value === 'webpay_plus' ? { payment_method: 'webpay_plus' } : {}),
        passengers: passengers.map(person => ({
          first_name: person.first_name.trim(),
          last_name: person.last_name.trim(),
          document_type: person.document_type,
          document_number: person.document_number.trim(),
          age: person.age
        })),
        ...(demoEnabled.value ? { notes: 'PRUEBA LOCAL. No corresponde a un cliente real.' } : {})
      })
    }
  }

  submitting.value = true
  locked.value = true

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 40000)

  try {
    const expected =
      sessionStorage.getItem(attemptStorageKey)

    const intentKey =
      `${bookingNamespace}-new-intent:${props.experience.id}`

    const intent = sessionStorage.getItem(intentKey)

    const prepared = await fetch(
      bookingEndpoint,
      {
        method: 'POST',
        credentials: 'same-origin',
        cache: 'no-store',
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          action: 'prepare',
          expected
        })
      }
    )

    if (!prepared.ok) {
      errorCode.value = String(prepared.status)
      return
    }

    const session = await prepared.json()

    if (
      typeof session.fingerprint !== 'string' ||
      !/^[a-f0-9]{64}$/.test(session.fingerprint)
    ) {
      throw new Error('Invalid booking session')
    }

    sessionStorage.setItem(
      attemptStorageKey,
      session.fingerprint
    )

    recoveredAttempt.value = true

    const response = await fetch(
      bookingEndpoint,
      {
        method: 'POST',
        credentials: 'same-origin',
        cache: 'no-store',
        signal: controller.signal,
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          action: 'submit',
          expected: session.fingerprint,
          intent,
          payload: JSON.parse(attempt.body)
        })
      }
    )

    if (!response.ok) {
      errorCode.value = String(response.status)

      if (response.status === 422) {
        // El backend ha rechazado los datos.
        // Permitir su corrección para un nuevo intento.
        locked.value = false
        attempt = null
      }

      return
    }

    const result = await response.json()
    const created = result.data?.reservation
    canTransfer.value = result.data?.can_transfer === true

    if (!created?.id || !created.currency) {
      throw new Error('Invalid reservation result')
    }

    // Guardar únicamente la información necesaria.
    // No persistir el token de acceso privado.
    reservation.value = {
      id: created.id,
      status: created.status,
      currency: created.currency,
      total_amount: created.total_amount,
      deposit_percentage: created.deposit_percentage,
      amount_due_now: created.amount_due_now,
      balance_due: created.balance_due,
      expires_at: created.expires_at,
      guests: created.guests
    }

    clearDraft(draftKey)
    clearDraft(`selection:${props.experience.id}`)
    delete memoryDocuments.value[draftKey]

    if (
      intent &&
      sessionStorage.getItem(intentKey) === intent
    ) {
      sessionStorage.removeItem(intentKey)
    }

    // The reservation and private recovery session are already persisted by
    // the server. Start Webpay before notifying the parent (which unmounts
    // this form). If the gateway is unreachable, retain the existing booking.
    let paymentStartFailed = false
    if (checkoutActive && webpayEnabled.value && bookingLive.value &&
        JSON.parse(attempt.body).payment_method === 'webpay_plus' &&
        created.status === 'pending') {
      try {
        await startWebpayCheckout(props.experience.id, Number(created.id), {
          environment: webpayMode,
          shouldNavigate: () => checkoutActive
        })
      } catch {
        paymentStartFailed = true
      }
    }

    window.dispatchEvent(new CustomEvent('sc-booking-created', {
      detail: { experienceId: props.experience.id, reservationId: Number(created.id), paymentStartFailed }
    }))
  } catch {
    errorCode.value = 'network'
  } finally {
    clearTimeout(timeout)
    submitting.value = false
  }
}

const {
  readDraft,
  saveDraft,
  clearDraft
} = useBookingDraft()

const draftKey =
  `passengers:${props.experience.id}:${props.departure.id}:${props.guests}`

const formElement = ref<HTMLFormElement | null>(null)
const lastField = ref('')
const draftRestored = ref(false)

// Los documentos se conservan únicamente en memoria
// durante la navegación dentro de la pestaña.

const memoryDocuments = useState<
  Record<string, {
    updatedAt: number
    numbers: string[]
  }>
>(
  'sc-demo-documents',
  () => ({})
)

interface PassengerDraft {
  guestName: string
  guestEmail: string
  guestPhone: string
  phoneCountry: CountryCode | ''
  lastField: string
  passengers: Array<{
    first_name: string
    last_name: string
    document_type: string
    age: number | null
  }>
}

function persistDraft() {
  if (
    !demoEnabled.value ||
    !draftRestored.value ||
    reservation.value
  ) return

  saveDraft<PassengerDraft>(draftKey, {
    guestName: guestName.value,
    guestEmail: guestEmail.value,
    guestPhone: guestPhone.value,
    phoneCountry: phoneCountry.value,
    lastField: lastField.value,
    passengers: passengers.map(person => ({
      first_name: person.first_name,
      last_name: person.last_name,
      document_type: person.document_type,
      age: person.age
    }))
  })

  memoryDocuments.value[draftKey] = {
    updatedAt: Date.now(),
    numbers: passengers.map(
      person => person.document_number
    )
  }
}

function rememberField(event: FocusEvent) {
  const element = event.target as HTMLInputElement

  if (element?.name) {
    lastField.value = element.name
    persistDraft()
  }
}

async function restoreDraft() {
  if (!demoEnabled.value) return

  const stored = readDraft<PassengerDraft>(draftKey)

  if (stored) {
    guestName.value = stored.guestName || ''
    guestEmail.value = stored.guestEmail || ''
    guestPhone.value = stored.guestPhone || ''

    if (
      stored.phoneCountry === '' ||
      countryOptions.value.some(
        country => country.code === stored.phoneCountry
      )
    ) {
      phoneCountry.value = stored.phoneCountry
    }

    lastField.value = stored.lastField || ''

    passengers.forEach((person, index) => {
      const saved = stored.passengers?.[index]

      if (!saved) return

      person.first_name = saved.first_name || ''
      person.last_name = saved.last_name || ''

      person.document_type =
        saved.document_type === 'rut'
          ? 'rut'
          : 'passport'

      person.age = saved.age
    })

    const documents = memoryDocuments.value[draftKey]

    if (
      documents &&
      Date.now() - documents.updatedAt < 30 * 60 * 1000
    ) {
      passengers.forEach((person, index) => {
        person.document_number =
          documents.numbers[index] || ''
      })
    }
  }

  draftRestored.value = true

  if (stored && lastField.value) {
    await nextTick()

    const fields = formElement.value
      ?.querySelectorAll<HTMLInputElement | HTMLSelectElement>(
        'input[name], select[name]'
      )

    const target = Array.from(fields || []).find(
      field => field.name === lastField.value
    )

    if (target) {
      target.focus({ preventScroll: true })

      target.scrollIntoView({
        block: 'center',
        behavior: 'auto'
      })
    }
  }
}

watch(
  [
    guestName,
    guestEmail,
    guestPhone,
    phoneCountry,
    passengers
  ],
  persistDraft,
  {
    deep: true,
    flush: 'post'
  }
)

onMounted(restoreDraft)
onBeforeUnmount(() => {
  checkoutActive = false
  persistDraft()
})


const rutTouched = reactive(new Set<number>())

function isValidRut(value: string): boolean {
  const clean = value
    .toUpperCase()
    .replace(/[.\s-]/g, '')

  if (!/^\d{1,8}[\dK]$/.test(clean)) {
    return false
  }

  const body = clean.slice(0, -1)
  const digit = clean.slice(-1)

  if (Number(body) === 0) return false

  let sum = 0
  let multiplier = 2

  for (let i = body.length - 1; i >= 0; i--) {
    sum += Number(body[i]) * multiplier
    multiplier = multiplier === 7 ? 2 : multiplier + 1
  }

  const result = 11 - (sum % 11)

  const expected =
    result === 11 ? '0' :
    result === 10 ? 'K' :
    String(result)

  return digit === expected
}

function hasRutError(
  person: {
    document_type: string
    document_number: string
  },
  index: number
): boolean {
  return (
    rutTouched.has(index) &&
    person.document_type === 'rut' &&
    !isValidRut(person.document_number)
  )
}

function updatePassengerDocument(
  event: Event,
  passenger: {
    document_type: string
    document_number: string
  }
) {
  const input = event.target as HTMLInputElement

  if (passenger.document_type !== 'rut') {
    passenger.document_number = input.value
    return
  }

  const clean = input.value
    .toUpperCase()
    .replace(/[^0-9K]/g, '')
    .replace(/K(?=.)/g, '')

  let formatted = clean

  if (clean.length > 1) {
    const body = clean.slice(0, -1)
    const digit = clean.slice(-1)

    formatted =
      body.replace(/\B(?=(\d{3})+(?!\d))/g, '.') +
      '-' +
      digit
  }

  passenger.document_number = formatted
  input.value = formatted
}

</script>


<template>
  <div class="sc-checkout">

    <template v-if="!reservation">

      <button
        v-if="!locked"
        class="back"
        type="button"
        @click="emit('back')"
      >
        ← {{ t('Volver a las fechas', 'Back to dates') }}
      </button>

      <h2>{{ t('Datos de la reserva', 'Booking details') }}</h2>

      <p class="summary">
        {{ experience.name }}<br>
        {{ date(departure.departure_at) }}<br>
        {{ guests }} {{ t('pasajeros', 'guests') }}
      </p>

      <button
        v-if="demoEnabled && !locked"
        type="button"
        class="demo-button"
        @click="fillDemo"
      >
        {{ t('Rellenar datos ficticios', 'Fill test details') }}
      </button>

      <p
        v-if="recoveredAttempt && !locked"
        class="notice"
        role="status"
      >
        {{ t(
          'Hay un intento anterior para esta salida. Ingresa los mismos datos para recuperar tu reserva sin duplicarla.',
          'There is a previous booking attempt for this departure. Enter the same details to recover your booking without duplicating it.'
        ) }}
      </p>

      <form
        ref="formElement"
        @focusin="rememberField"
        @submit.prevent="createBooking"
      >

        <fieldset :disabled="locked">

          <h3>
            {{ t('Titular de la reserva', 'Booking contact') }}
          </h3>

          <label>
            {{ t('Nombre completo', 'Full name') }}
            <input
              v-model="guestName" name="guest-name"
              maxlength="255"
              required
            >
          </label>

          <label>
            {{ t('Correo electrónico', 'Email address') }}
            <input
              v-model="guestEmail" name="guest-email"
              type="email"
              maxlength="255"
              required
            >
          </label>

          <div class="phone-field">

            <label :for="phoneFieldId">
              {{ t('Teléfono / WhatsApp', 'Phone / WhatsApp') }}
            </label>

            <div class="phone-input-group">

              <PhoneCountrySelect
                v-model="phoneCountry"
                :options="countryOptions"
                :label="t('Prefijo telefónico', 'Country calling code')"
                :placeholder="t('Buscar país...', 'Search country...')"
                :other-label="t('Otro prefijo internacional',
                                'Other calling code')"
                :empty-label="t('No se encontraron países',
                                'No countries found')"
              />

              <input
                :id="phoneFieldId"
                v-model="guestPhone" name="guest-phone"
                type="tel"
                inputmode="tel"
                autocomplete="tel"
                :placeholder="phonePlaceholder"
                :aria-invalid="phoneError"
                maxlength="30"
                required
                @blur="normalizePastedNumber"
              >

            </div>

            <p v-if="phoneError" class="phone-error" role="alert">
              {{ t(
                'Ingresa un número telefónico internacional válido.',
                'Enter a valid international phone number.'
              ) }}
            </p>

          </div>

          <section
            v-for="(person, index) in passengers"
            :key="index"
            class="passenger"
          >

            <h3>
              {{ t('Pasajero', 'Guest') }} {{ index + 1 }}
            </h3>

            <label>
              {{ t('Nombre', 'First name') }}
              <input
                v-model="person.first_name" :name="`passenger-${index}-first-name`"
                maxlength="150"
                required
              >
            </label>

            <label>
              {{ t('Apellido', 'Last name') }}
              <input
                v-model="person.last_name" :name="`passenger-${index}-last-name`"
                maxlength="150"
                required
              >
            </label>

            <label>
              {{ t('Tipo de documento', 'Document type') }}
              <select v-model="person.document_type" :name="`passenger-${index}-document-type`">
                <option value="rut">RUT</option>
                <option value="passport">
                  {{ t('Pasaporte', 'Passport') }}
                </option>
              </select>
            </label>

            <label>
              {{ t('Número de documento', 'Document number') }}
              <input
                :value="person.document_number"
                @input="updatePassengerDocument($event, person)"
                @blur="rutTouched.add(index)"
                :name="`passenger-${index}-document-number`"
                :aria-invalid="hasRutError(person, index)"
                :aria-describedby="hasRutError(person, index) ? `rut-error-${index}` : undefined"
                :class="{ 'invalid-rut-input': hasRutError(person, index) }"
                maxlength="50"
                required
              >

              <span
                v-if="hasRutError(person, index)"
                :id="`rut-error-${index}`"
                class="rut-field-error"
                role="alert"
              >
                {{ t(
                  'El RUT ingresado no es válido. Revisa el número y su dígito verificador.',
                  'Invalid Chilean RUT. Check the number and verification digit.'
                ) }}
              </span>
            </label>

            <label>
              {{ t('Edad', 'Age') }}
              <input
                v-model.number="person.age" :name="`passenger-${index}-age`"
                type="number"
                min="0"
                max="120"
                step="1"
                required
              >
            </label>

          </section>

        </fieldset>

        <fieldset v-if="webpayAvailable" :disabled="locked" class="payment-choice">
          <legend>{{ t('Medio de pago', 'Payment method') }}</legend>
          <div class="payment-options" :class="{ 'has-selection': paymentMethod !== null }">
            <label class="payment-option" :class="{ selected: paymentMethod === 'bank_transfer' }">
              <input v-model="paymentMethod" name="payment-method" type="radio" value="bank_transfer" required>
              <span class="payment-option-name">{{ t('Transferencia bancaria', 'Bank transfer') }}</span>
              <span class="payment-option-detail">{{ t('Datos bancarios y comprobante', 'Bank details and receipt') }}</span>
            </label>
            <label class="payment-option" :class="{ selected: paymentMethod === 'webpay_plus' }">
              <input v-model="paymentMethod" name="payment-method" type="radio" value="webpay_plus" required>
              <span class="payment-option-name">Webpay Plus</span>
              <span class="payment-option-detail">{{ webpaySandbox
                  ? t('Débito o crédito · Prueba', 'Debit or credit · Test')
                  : t('Tarjetas de débito y crédito', 'Debit and credit cards') }}</span>
            </label>
          </div>
          <p v-if="webpaySandbox && paymentMethod === 'webpay_plus'" class="notice">{{ t('Ambiente de integración: no uses tarjetas reales.', 'Test environment: do not use real cards.') }}</p>
        </fieldset>
        <p v-if="errorCode" class="error" role="alert">
          {{ errorMessage }}
        </p>

        <button
          class="primary"
          type="submit"
          :disabled="submitting || !bookingEnabled || errorCode === '409' || (webpayAvailable && !paymentMethod)"
        >
          {{
            submitting
              ? t('Procesando...', 'Processing...')
              : locked
                ? t('Reintentar envío', 'Retry submission')
                : webpayAvailable ? t('Pagar ahora', 'Pay now')
                  : demoEnabled ? t('Crear reserva de prueba', 'Create test booking') : t('Crear reserva', 'Create booking')
          }}
        </button>

      </form>

    </template>

    <template v-else>

      <div class="notice" role="status">
        {{ demoEnabled ? t('Reserva de prueba creada', 'Test booking created') : t('Reserva recibida', 'Booking received') }}
        · #{{ reservation.id }}
      </div>

      <h2>{{ t('Completa tu reserva', 'Complete your booking') }}</h2>

      <p v-if="bookingLive" class="notice">{{ t('Consulta el estado de la reserva y las instrucciones de pago en esta misma página. No realices un pago si no aparecen instrucciones vigentes.', 'Check your booking status and current payment instructions on this page. Do not pay without valid instructions.') }}</p>
      <p v-else-if="!canTransfer" class="notice">
        {{ t(
          'Esta reserva no admite una nueva transferencia. Consulta su estado con nuestro equipo.',
          'This booking does not accept a new bank transfer. Contact our team to check its status.'
        ) }}
      </p>

      <template v-if="canTransfer && demoEnabled">
      <div class="amount">
        <span>{{ t('Anticipo requerido', 'Required deposit') }}</span>

        <strong>
          {{ money(reservation.amount_due_now, reservation.currency) }}
        </strong>

        <small>
          {{ t('Saldo estimado después del anticipo',
               'Estimated balance after deposit') }}:
          {{ money(
            Number(reservation.total_amount)
              - Number(reservation.amount_due_now),
            reservation.currency
          ) }}
        </small>
      </div>

      <h3>{{ t('Transferencia bancaria', 'Bank transfer') }}</h3>

      <dl class="bank-data">
        <dt>{{ t('Titular', 'Account holder') }}</dt>
        <dd>Sur Caminantes</dd>

        <dt>{{ t('Banco', 'Bank') }}</dt>
        <dd>{{ t('Por configurar', 'Not configured') }}</dd>

        <dt>{{ t('Número de cuenta', 'Account number') }}</dt>
        <dd>{{ t('Por configurar', 'Not configured') }}</dd>
      </dl>

      <p class="notice">
        {{ t(
          'Datos ficticios. No realizar transferencias.',
          'Test details only. Do not transfer money.'
        ) }}
      </p>

      <p v-if="reservation.expires_at">
        {{ t('Vencimiento', 'Expires') }}:
        {{ date(reservation.expires_at) }}
      </p>

      <p>
        {{ t(
          'Envía el comprobante por WhatsApp adjuntándolo a la conversación.',
          'Send your payment receipt by attaching it to the WhatsApp conversation.'
        ) }}
      </p>

      <a
        class="whatsapp"
        :href="whatsappUrl"
        target="_blank"
        rel="noopener noreferrer"
      >
        {{ t('Enviar comprobante por WhatsApp',
             'Send receipt via WhatsApp') }}
      </a>

      <small>
        {{ t(
          'Esta reserva no está confirmada. El pago requiere verificación manual.',
          'This booking is not confirmed. Payment requires manual verification.'
        ) }}
      </small>
      </template>

    </template>

  </div>
</template>

<style scoped>
.sc-checkout,
.sc-checkout * {
  box-sizing: border-box;
}

.sc-checkout h2 {
  font-size: 23px;
  margin: 16px 0;
}

.sc-checkout h3 {
  font-size: 16px;
  margin: 18px 0;
}

fieldset {
  border: 0;
  padding: 0;
  margin: 0;
  min-width: 0;
}

label {
  display: grid;
  gap: 7px;
  font-weight: 700;
  font-size: 12px;
  margin: 14px 0;
}

input,
select {
  width: 100%;
  min-height: 45px;
  border: 1px solid #dbcfba;
  border-radius: 7px;
  padding: 10px;
  font: inherit;
  font-size: 16px;
  color: #39261f;
  background: #fff;
}

.passenger {
  border-top: 1px solid #e2d7c4;
  margin-top: 24px;
}

.summary,
.amount,
.notice,
.error {
  padding: 14px;
  border-radius: 9px;
  background: #f1e7d2;
  font-size: 13px;
  line-height: 1.7;
}

.amount {
  display: grid;
  gap: 8px;
}

.amount strong {
  font-size: 25px;
}

.notice {
  background: #f8edcf;
}

.error {
  background: #fbe7e0;
  color: #8b3020;
}

.bank-data {
  display: grid;
  gap: 7px;
}

.bank-data dt {
  font-size: 11px;
  text-transform: uppercase;
}

.bank-data dd {
  margin: 0 0 10px;
  font-weight: 700;
}

.primary,
.whatsapp,
.demo-button {
  display: block;
  width: 100%;
  border: 0;
  border-radius: 9px;
  padding: 16px 12px;
  font: inherit;
  font-size: 13px;
  font-weight: 800;
  text-align: center;
  text-decoration: none;
  cursor: pointer;
}

.primary {
  background: #e5a519;
  color: #39261f;
  margin-top: 20px;
}

.primary:disabled {
  opacity: .5;
  cursor: not-allowed;
}

.demo-button {
  background: #f1e7d2;
  color: #39261f;
}

.whatsapp {
  background: #198e51;
  color: #fff;
  margin: 18px 0;
}

.back {
  background: none;
  border: 0;
  padding: 0;
  color: #865d24;
  cursor: pointer;
  font: inherit;
  font-size: 13px;
}

p,
small {
  font-size: 13px;
  line-height: 1.7;
}

.phone-field {
  margin: 14px 0;
}

.phone-field > label {
  margin-bottom: 7px;
}

.phone-input-group {
  display: grid;
  grid-template-columns: 122px minmax(0, 1fr);
  gap: 8px;
  align-items: stretch;
}

.phone-input-group input,
.phone-input-group select {
  width: 100%;
  min-width: 0;
  min-height: 46px;
}

.phone-prefix {
  padding-right: 8px;
  font-size: 13px;
}

.phone-error {
  color: #a43124;
  font-size: 12px;
  margin: 6px 0;
}

@media (max-width: 340px) {
  .phone-input-group {
    grid-template-columns: 105px minmax(0, 1fr);
  }
}

.invalid-rut-input {
  border-color: #bd3939 !important;
  background: #fff8f7 !important;
}

.rut-field-error {
  display: block;
  margin-top: 7px;
  color: #a52b2b;
  font-size: 12px;
  font-weight: 500;
  line-height: 1.5;
}
.payment-choice { margin: 24px 0 4px; }
.payment-choice legend { font-weight: 800; font-size: 15px; margin-bottom: 12px; }
.payment-options { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
.payment-choice .payment-option {
  position: relative; display: grid; grid-template-rows: auto auto 1fr;
  align-content: start; gap: 6px; min-width: 0; min-height: 112px;
  padding: 12px; margin: 0; border: 1px solid #d8c6a9;
  border-radius: 10px; background: #fffdf8; cursor: pointer;
  transition: background .15s, border-color .15s, box-shadow .15s;
}
.payment-choice .payment-option input {
  appearance: auto; width: 16px; height: 16px; min-height: 0;
  padding: 0; margin: 0 0 4px; accent-color: #98621b;
}
.payment-option-name { font-size: 13px; line-height: 1.35; overflow-wrap: anywhere; }
.payment-option-detail { font-size: 11px; font-weight: 500; line-height: 1.4; }
.has-selection .payment-option:not(.selected) { background: #efefed; border-color: #deded8; color: #666; }
.payment-choice .payment-option.selected { background: #fff4d8; border-color: #b67b18; box-shadow: 0 0 0 1px #b67b18; }
.payment-choice .payment-option:focus-within { outline: 2px solid #95611e; outline-offset: 3px; }
.payment-choice:not(:disabled) .payment-option:hover { border-color: #b67b18; }
.payment-choice:disabled .payment-option { cursor: default; }
@media (max-width: 350px) { .payment-options { grid-template-columns: 1fr; } }
</style>
