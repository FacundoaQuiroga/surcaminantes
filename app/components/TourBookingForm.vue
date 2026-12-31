<script setup lang="ts">
import TourPassengerForm from '~/components/TourPassengerForm.vue'
import BookingTrustDetails from '~/components/BookingTrustDetails.vue'
const checkoutOpen = ref(false)
import type {
  BookingExperience,
  BookingDeparture,
} from '~/composables/useBookingApi'

const props = withDefaults(defineProps<{
  experience: BookingExperience
  whatsappHref?: string
}>(), {
  whatsappHref: 'https://wa.me/56967751739',
})

const emit = defineEmits<{
  continue: [selection: {
    experienceId: number
    departureId: number
    guests: number
  }]
  change: []
}>()

const api = useBookingApi()

const lang = useState<'es' | 'en'>(
  'site-language',
  () => 'es'
)

const t = (es: string, en: string) =>
  lang.value === 'en' ? en : es

const departureFieldId = useId()
const guestsFieldId = useId()

const departures = ref<BookingDeparture[]>([])
const departureId = ref(0)
const guests = ref(1)

const loadingDates = ref(true)
const datesError = ref(false)

let requestId = 0

const departure = computed(() =>
  departures.value.find(item =>
    item.id === departureId.value &&
    item.is_bookable &&
    item.available_seats > 0
  )
)

const hasBookableDates = computed(() =>
  departures.value.some(item =>
    item.is_bookable &&
    item.available_seats > 0
  )
)

const maxGuests = computed(() =>
  departure.value?.available_seats ?? 0
)

const subtotal = computed(() =>
  Number(departure.value?.price_per_person ?? 0)
    * guests.value
)

const deposit = computed(() =>
  subtotal.value
    * (departure.value?.deposit_percentage ?? 0)
    / 100
)

const canContinue = computed(() =>
  !!departure.value &&
  Number.isInteger(guests.value) &&
  guests.value > 0 &&
  guests.value <= maxGuests.value &&
  !loadingDates.value &&
  !datesError.value
)

watch(departureId, () => {
  guests.value = 1
})

watch([departureId, guests], () => {
  emit('change')
})

function money(
  value: number | string,
  currency = 'CLP'
) {
  return new Intl.NumberFormat(
    lang.value === 'en' ? 'en-US' : 'es-CL',
    {
      style: 'currency',
      currency,
      currencyDisplay: 'code',
      maximumFractionDigits: currency === 'CLP' ? 0 : 2,
    }
  ).format(Number(value))
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat(
    lang.value === 'en' ? 'en-GB' : 'es-CL',
    {
      timeZone: 'America/Santiago',
      dateStyle: 'long',
      timeStyle: 'short',
    }
  ).format(new Date(value))
}

async function loadDates() {
  const current = ++requestId

  loadingDates.value = true
  datesError.value = false
  emit('change')

  try {
    const dates = await api.allDepartures(
      props.experience.id
    )

    if (current !== requestId) return

    departures.value = dates.sort(
      (a, b) =>
        Date.parse(a.departure_at) -
        Date.parse(b.departure_at)
    )

    if (!departure.value) {
      departureId.value = 0
      guests.value = 1
    } else {
      guests.value = Math.min(
        guests.value,
        maxGuests.value
      )
    }
  } catch {
    if (current === requestId) {
      datesError.value = true
      departures.value = []
      departureId.value = 0
      guests.value = 1
    }
  } finally {
    if (current === requestId) {
      loadingDates.value = false
    }
  }
}

function continueBooking() {
  if (!canContinue.value || !departure.value) return

  checkoutOpen.value = true
}


const { readDraft, saveDraft } = useBookingDraft()

const selectionRestored = ref(false)

const selectionKey = computed(
  () => `selection:${props.experience.id}`
)

function saveSelection() {
  if (!selectionRestored.value) return

  saveDraft(selectionKey.value, {
    departureId: departureId.value,
    guests: guests.value,
    checkoutOpen: checkoutOpen.value
  })
}

onMounted(async () => {
  const stored = readDraft<{
    departureId: number
    guests: number
    checkoutOpen: boolean
  }>(selectionKey.value)

  await loadDates()

  if (stored) {
    const available = departures.value.find(
      item =>
        item.id === stored.departureId &&
        item.is_bookable &&
        item.available_seats > 0
    )

    if (available) {
      departureId.value = available.id

      await nextTick()

      guests.value = Math.max(
        1,
        Math.min(
          stored.guests,
          available.available_seats
        )
      )

      checkoutOpen.value =
        stored.checkoutOpen &&
        guests.value === stored.guests
    }
  }

  selectionRestored.value = true
})

watch(
  [departureId, guests, checkoutOpen],
  saveSelection
)


watch(
  () => props.experience.id,
  () => {
    departureId.value = 0
    guests.value = 1
    loadDates()
  }
)

onBeforeUnmount(() => {
  requestId++
})
</script>

<template>
  <div class="tour-booking-form">
    <template v-if="!checkoutOpen">


          <div class="panel-heading">
            <h2>{{ t('Reserva online', 'Book online') }}</h2>

            <div v-if="experience.price_from !== null" class="starting-price">
              <small>{{ t('Desde', 'From') }}</small>
              <strong>{{ money(experience.price_from, experience.currency) }}</strong>
              <small>{{ t('por persona', 'per person') }}</small>
            </div>
          </div>

          <p v-if="loadingDates">
            {{ t('Consultando fechas...', 'Loading dates...') }}
          </p>

          <div v-else-if="datesError" role="alert">
            <p>{{ t('No pudimos consultar las fechas.', 'Unable to load dates.') }}</p>
            <button type="button" class="retry" @click="loadDates">
              {{ t('Reintentar', 'Try again') }}
            </button>
          </div>

          <template v-else>

            <label :for="departureFieldId">
              {{ t('Fecha y horario', 'Date and time') }}
            </label>

            <select :id="departureFieldId"
              v-model.number="departureId"
              :disabled="!hasBookableDates">
              <option :value="0" disabled>
                {{ t('Seleccionar fecha', 'Select a date') }}
              </option>

              <option
                v-for="date in departures"
                :key="date.id"
                :value="date.id"
                :disabled="!date.is_bookable || date.available_seats <= 0"
              >
                {{ formatDate(date.departure_at) }}
              </option>
            </select>



              <label :for="guestsFieldId">
                {{ t('Pasajeros', 'Guests') }}
              </label>

              <select :id="guestsFieldId" v-model.number="guests" :disabled="!departure">
                <option v-for="n in (departure ? maxGuests : 1)" :key="n" :value="n">
                  {{ n }}
                </option>
              </select>

            <template v-if="departure">

              <p class="availability">
                <span class="status-dot"></span>
                {{ maxGuests }} {{ t('cupos disponibles', 'seats available') }}
              </p>

              <div class="price-summary">

                <div class="summary-row">
                  <span>{{ t('Total estimado', 'Estimated total') }}</span>
                  <strong>{{ money(subtotal, departure.currency) }}</strong>
                </div>

                <div class="summary-row">
                  <span>
                    {{ t('Anticipo', 'Deposit') }}
                    ({{ departure.deposit_percentage }}%)
                  </span>
                  <b>{{ money(deposit, departure.currency) }}</b>
                </div>

                <div class="summary-row">
                  <span>{{ t('Saldo estimado', 'Estimated balance') }}</span>
                  <b>{{ money(subtotal - deposit, departure.currency) }}</b>
                </div>

              </div>

              <small class="estimate-note">
                {{ t(
                  'Importes estimados hasta confirmar la reserva. Horario de Chile.',
                  'Estimated amounts until booking confirmation. Chilean local time.'
                ) }}
              </small>



            </template>

            <p v-else-if="!hasBookableDates">
              {{ t(
                'No hay salidas reservables actualmente.',
                'No departures available at present.'
              ) }}
            </p>

            <p v-else>
              {{ t(
                'Selecciona una fecha para continuar.',
                'Select a date to continue.'
              ) }}
            </p>

          </template>

          <button
                type="button"
                class="continue-booking"
                :disabled="!canContinue"
                @click="continueBooking"
              >
                {{ t(
                  'Agregar a mi reserva',
                  'Add to my booking'
                ) }} →
              </button>

<BookingTrustDetails
      :whatsapp-href="whatsappHref"
      :webpay-available="experience.webpay_available === true"
    />


    </template>

    <TourPassengerForm
      v-else-if="departure"
      :experience="experience"
      :departure="departure"
      :guests="guests"
      @back="checkoutOpen = false"
    />
  </div>
</template>

<style scoped>
.panel-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding-bottom: 20px;
  border-bottom: 1px solid #e8dfd0;
}

.panel-heading h2 {
  font-size: 22px;
  margin: 0;
}

.starting-price {
  text-align: right;
  display: grid;
  gap: 3px;
}

.starting-price strong {
  font-size: 23px;
}

.starting-price small {
  font-size: 11px;
  color: #78634e;
}

label {
  display: block;
  font-size: 12px;
  letter-spacing: .8px;
  font-weight: 800;
  margin: 22px 0 9px;
  text-transform: uppercase;
}

select {
  display: block;
  width: 100%;
  min-height: 48px;
  border: 1px solid #d9cebb;
  padding: 12px;
  background: white;
  border-radius: 7px;
  color: inherit;
  font: inherit;
}

.availability {
  display: flex;
  align-items: center;
  gap: 9px;
  font-size: 13px;
  font-weight: 800;
  color: #41653b;
  margin: 14px 0;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #52764a;
}

.price-summary {
  padding: 18px 15px;
  background: #f4ecdb;
  border-radius: 10px;
  margin-top: 22px;
}

.summary-row {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  margin: 10px 0;
  font-size: 13px;
}

.summary-row:first-child {
  font-size: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #ded0b7;
}

.estimate-note {
  display: block;
  color: #746653;
  line-height: 1.5;
  font-size: 11px;
  margin-top: 12px;
}

.payment-info {
  display: grid;
  gap: 7px;
  font-size: 13px;
  line-height: 1.6;
  padding-top: 22px;
  margin-top: 20px;
  border-top: 1px solid #e8dfd0;
}

.whatsapp-link {
  display: flex;
  justify-content: center;
  text-align: center;
  text-decoration: none;
  color: #3d1e07;
  border: 1px solid #b9a789;
  font-weight: 800;
  font-size: 12px;
  border-radius: 8px;
  padding: 14px 12px;
  margin-top: 22px;
  transition: background .2s;
}

.whatsapp-link:hover {
  background: #f1e5ca;
}


.tour-booking-form,
.tour-booking-form * {
  box-sizing: border-box;
}

.continue-booking {
  width: 100%;
  min-height: 50px;
  margin-top: 20px;
  padding: 14px;
  border: 0;
  border-radius: 9px;
  background: #e5a519;
  color: #39261f;
  font: inherit;
  font-size: 13px;
  font-weight: 800;
  cursor: pointer;
}

.continue-booking:disabled {
  opacity: .45;
  cursor: not-allowed;
}

.continue-booking:focus-visible {
  outline: 2px solid #39261f;
  outline-offset: 3px;
}

.retry {
  padding: 12px 18px;
  cursor: pointer;
}

@media (max-width: 450px) {
  .panel-heading h2 {
    font-size: 20px;
  }

  .starting-price strong {
    font-size: 18px;
  }

  select {
    font-size: 16px;
  }
}

.payment-info {
  background: #f1e7d2;
  margin-top: 18px;
  padding: 15px;
  border: 1px solid #e9dcc2;
  border-radius: 10px;
}

.bank-heading {
  display: flex;
  align-items: center;
  gap: 10px;
}

.bank-heading svg {
  width: 22px;
  height: 22px;
  stroke: #a8782b;
  stroke-width: 1.6;
  stroke-linecap: round;
  stroke-linejoin: round;
  fill: none;
  flex-shrink: 0;
}

.panel-heading {
  align-items: flex-start;
}

.continue-booking {
  min-height: 54px;
  letter-spacing: .7px;
  text-transform: uppercase;
}

.whatsapp-link {
  border-radius: 12px;
}

.panel-heading {
  padding-bottom: 14px;
  margin-bottom: 12px;
}

.panel-heading h2 {
  font-size: 22px;
  line-height: 1.15;
}

.starting-price {
  flex-shrink: 0;
}

.starting-price strong {
  font-size: 20px;
}

.tour-booking-form label {
  margin-top: 15px;
  margin-bottom: 7px;
}

.tour-booking-form select {
  min-height: 44px;
  height: auto;
}

.price-summary {
  padding: 12px;
  margin: 12px 0;
  gap: 6px;
}

.continue-booking {
  min-height: 48px;
  margin-top: 14px;
  border-radius: 10px;
}

.continue-booking:disabled {
  opacity: .6;
  cursor: not-allowed;
}
</style>
