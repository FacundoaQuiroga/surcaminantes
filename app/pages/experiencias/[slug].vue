<script setup lang="ts">
import BookingHeader from '~/components/BookingHeader.vue'
import ExperiencePhotoGallery from '~/components/ExperiencePhotoGallery.vue'
import tours from '~/data/tour-editorial.json'
import TourBookingForm from '~/components/TourBookingForm.vue'
import bookingLinks from '~/data/booking-experience-links.json'
import type { BookingExperience } from '~/composables/useBookingApi'

const route = useRoute()
const lang = useState<'es' | 'en'>('site-language', () => 'es')

definePageMeta({ key: route => route.path })
type WebTour = (typeof tours)[number] & {
  experienceId?: number, duration?: string, durationEn?: string, coverTablet?: string,
  desktopX?: number, desktopY?: number, tabletX?: number, tabletY?: number,
  mobileX?: number, mobileY?: number,
  desktopZoom?: number, tabletZoom?: number, mobileZoom?: number
}
const cmsEnabled = String(useRuntimeConfig().public.webContentEnabled) === 'true'
const { data: catalog, error: catalogError } = await useAsyncData('detail-web-experiences', () =>
  cmsEnabled ? $fetch<{enabled: boolean, experiences: WebTour[]}>('/api/web-experiences')
    : Promise.resolve({ enabled: false, experiences: [] })
)
if (cmsEnabled && catalogError.value) throw createError({statusCode: 503, statusMessage: 'Experiencia temporalmente no disponible'})
const selectedTour: WebTour | undefined = (cmsEnabled ? catalog.value?.experiences || [] : tours).find(item => item.slug === route.params.slug)

if (!selectedTour) {
  throw createError({
    statusCode: 404,
    statusMessage: 'Experiencia no encontrada',
  })
}

const tour: WebTour = selectedTour

const t = (es: string, en: string) =>
  lang.value === 'en' ? en : es

const name = computed(() => t(tour.name, tour.nameEn))

const description = computed(() =>
  t(tour.description, tour.descriptionEn)
)

const category = computed(() => {
  if (tour.category === 'nocturna') return t('Nocturna', 'Night hike')
  if (tour.category === 'rural') return t('Rural', 'Countryside')
  return t('Pueblo', 'Town hike')
})

const difficulty = computed(() => {
  const levels = {
    low: t('Dificultad baja', 'Easy'),
    medium: t('Dificultad media', 'Moderate'),
    high: t('Dificultad alta', 'Challenging'),
    pending: t('Dificultad por confirmar', 'Difficulty to be confirmed'),
  }

  return levels[tour.difficulty as keyof typeof levels]
    || levels.pending
})

const whatsapp = computed(() => {
  const message = t(
    `Hola Sur Caminantes, me gustaría consultar disponibilidad para ${name.value}.`,
    `Hello Sur Caminantes, I would like to check availability for ${name.value}.`
  )

  return 'https://wa.me/56967751739?text=' + encodeURIComponent(message)
})


const bookingApi = useBookingApi()
const bookingConfig = useRuntimeConfig()

const bookingExperience = ref<BookingExperience | null>(null)
const bookingLoading = ref(false)
const bookingError = ref(false)
const bookingUnavailable = ref(false)
const bookingSelectionReady = ref(false)

const companySlug = computed(() =>
  bookingConfig.public.bookingCompanySlug
)

const bookingPreview = computed(() =>
  import.meta.dev &&
  companySlug.value === 'empresa-demo' &&
  tour.slug === 'sendero-rio-espolon' &&
  route.query.bookingPreview !== '0'
)

const bookingLive = computed(() =>
  companySlug.value === 'sur-caminantes' &&
  String(bookingConfig.public.bookingEnabled) === 'true'
)

const bookingExperienceId = computed(() => {
  if (bookingPreview.value) return 4
  if (companySlug.value !== 'sur-caminantes') return 0

  if (cmsEnabled) return Number.isSafeInteger(tour.experienceId) && Number(tour.experienceId) > 0 ? Number(tour.experienceId) : 0

  const fallback = (bookingLinks as Record<string, Record<string, number>>)[companySlug.value] || {}
  let configured: Record<string, unknown> = {}
  try {
    const raw: unknown = bookingConfig.public.bookingExperienceLinks
    const parsed = typeof raw === 'string' ? JSON.parse(raw || '{}') : raw
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) configured = parsed
  } catch { return 0 }
  const id = Number(configured[tour.slug] ?? fallback[tour.slug] ?? 0)
  return Number.isSafeInteger(id) && id > 0 ? id : 0
})

const bookingPrice = computed(() => {
  if (!bookingExperienceId.value || (!bookingLive.value && !bookingPreview.value)) {
    return tour.priceFrom
  }

  if (
    bookingExperience.value?.currency !== 'CLP' ||
    bookingExperience.value?.price_from == null
  ) {
    return null
  }

  const amount = Number(
    bookingExperience.value.price_from
  )

  return Number.isFinite(amount) && amount > 0
    ? amount
    : null
})

let bookingRequestId = 0

async function loadBookingExperience() {
  const current = ++bookingRequestId

  bookingExperience.value = null
  bookingError.value = false
  bookingUnavailable.value = false
  bookingLoading.value = false
  bookingSelectionReady.value = false

  if (!bookingExperienceId.value || (!bookingLive.value && !bookingPreview.value)) return

  bookingLoading.value = true

  try {
    const result = await bookingApi.getExperience(
      bookingExperienceId.value
    )

    if (current === bookingRequestId) {
      bookingExperience.value = result
      bookingUnavailable.value = result === null
    }
  } catch {
    if (current === bookingRequestId) {
      bookingError.value = true
    }
  } finally {
    if (current === bookingRequestId) {
      bookingLoading.value = false
    }
  }
}

onMounted(loadBookingExperience)

watch(
  [bookingExperienceId, bookingLive, bookingPreview],
  loadBookingExperience
)

onBeforeUnmount(() => {
  bookingRequestId++
})

useHead(() => ({
  title: `${name.value} | Sur Caminantes`,
  meta: [
    { name: 'description', content: description.value },
  ],
}))

const heroTitleAccents: Record<string, string> = {
  'Sendero Río Espolón': 'Río Espolón',
  'Historias en el Cementerio': 'Cementerio',
  'Miradores García': 'García',
  'Copa del Agua · Nocturna': 'Agua · Nocturna',
  'Cerro de la Bandera': 'Bandera',
  'Cerro de la Bandera · Nocturna': 'Bandera · Nocturna'
}

function heroTitleLead(value: string): string {
  const accent = heroTitleAccents[value]

  return accent
    ? value.slice(0, -accent.length).trim()
    : value
}

</script>

<template>
  <div class="tour-page">

    <BookingHeader reserve-href="#reserva" />

    <section
      class="tour-hero"
      :class="{ 'cms-hero': cmsEnabled }"
      :style="{
        '--tour-cover': `url('${tour.cover}')`,
        '--tour-cover-mobile': `url('${tour.coverMobile}')`,
        '--tour-cover-tablet': `url('${tour.coverTablet || tour.coverMobile}')`,
        '--tour-position': `${tour.desktopX ?? 50}% ${tour.desktopY ?? 50}%`,
        '--tour-position-tablet': `${tour.tabletX ?? 50}% ${tour.tabletY ?? 50}%`,
        '--tour-position-mobile': `${tour.mobileX ?? 50}% ${tour.mobileY ?? 50}%`,
        '--tour-zoom': (tour.desktopZoom ?? 100) / 100,
        '--tour-zoom-tablet': (tour.tabletZoom ?? 100) / 100,
        '--tour-zoom-mobile': (tour.mobileZoom ?? 100) / 100
      }"
    >
      <div class="hero-content">

        <a class="breadcrumb" href="/#experiencias">
          {{ t('Inicio / Experiencias', 'Home / Experiences') }}
        </a>

        <p class="category">{{ category }} · FUTALEUFÚ</p>

        <h1 class="experience-title">
          <span>{{ heroTitleLead(name) }}</span>
          <em v-if="heroTitleAccents[name]">{{ heroTitleAccents[name] }}</em>
        </h1>

        <p class="hero-description">{{ description }}</p>

        <div class="hero-facts">
          <span>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <rect x="5" y="6" width="14" height="16" rx="4"/>
              <path d="M9 6V4a3 3 0 0 1 6 0v2"/>
              <rect x="8" y="14" width="8" height="5" rx="1"/>
              <path d="M5 10H3v6h2M19 10h2v6h-2"/>
            </svg>
            {{ t('Senderismo guiado', 'Guided hiking') }}
          </span>

          <span>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M5 3h7v7l2 3 5 2c2 1 3 2 3 5H3v-5l2-4Z"/>
              <path d="M3 17h19M8 6h4M8 9h4M11 12l3-1"/>
            </svg>
            {{ difficulty }}
          </span>
        </div>

      </div>
    </section>

    <main class="tour-container">

      <div class="tour-layout">

        <div class="tour-content">

          <section>
            <p class="eyebrow">{{ t('EL RECORRIDO', 'THE TRAIL') }}</p>
            <h2>{{ t('Descubre la experiencia', 'Discover the experience') }}</h2>
            <p>{{ description }}</p>
          </section>

          <section class="details">

            <h2>{{ t('Información de la salida', 'Tour information') }}</h2>

            <div class="facts-grid">

              <div>
                <span><svg class="fact-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/>
      <circle cx="12" cy="10" r="2.5"/>
    </svg>{{ t('Punto de encuentro', 'Meeting point') }}</span>
                <strong>{{ t(tour.meeting, tour.meetingEn) }}</strong>
              </div>

              <div>
                <span><svg class="fact-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d="m2 20 7-13 5 8 3-5 5 10H2Z"/>
      <path d="m6 12 3 2 2-3"/>
    </svg>{{ t('Tipo de experiencia', 'Experience type') }}</span>
                <strong>{{ category }}</strong>
              </div>

              <div>
                <span><svg class="fact-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 3h7v7l2 3 5 2c2 1 3 2 3 5H3v-5l2-4Z"/>
      <path d="M3 17h19M8 6h4M8 9h4"/>
    </svg>{{ t('Dificultad', 'Difficulty') }}</span>
                <strong>{{ difficulty }}</strong>
              </div>

              <div>
                <span><svg class="fact-icon" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="9"/>
      <path d="M12 7v5l3 2"/>
    </svg>{{ t('Duración', 'Duration') }}</span>
                <strong>{{ t(tour.duration || 'Consultar con nuestros guías', tour.durationEn || 'Check with our guides') }}</strong>
              </div>

            </div>
          </section>

          <section v-if="tour.photos.length" class="gallery">

            <p class="eyebrow">{{ t('FOTOGRAFÍA PROPIA', 'OUR PHOTOGRAPHY') }}</p>

            <h2>{{ t('Conoce el paisaje', 'Explore the landscape') }}</h2>

            <ExperiencePhotoGallery
              :photos="tour.photos"
              :name="name"
              :lang="lang"
            />

          </section>

        </div>

        <aside id="reserva" class="reserve-panel">

          <template v-if="bookingExperienceId">

            <div
              v-if="bookingPreview"
              class="booking-preview-notice"
              role="note"
            >
              <strong>
                {{ t('Prueba local · Los Sentidos',
                     'Local test · Los Sentidos') }}
              </strong>
              <p>
                {{ t(
                  'Estos precios y fechas corresponden a Empresa Demo, no al Sendero Río Espolón.',
                  'These prices and dates are demo data, not data for Sendero Río Espolón.'
                ) }}
              </p>
            </div>

            <BookingRecovery
              :enabled="bookingPreview || companySlug === 'sur-caminantes'"
              :allow-new="(bookingPreview || bookingLive) && !bookingUnavailable"
              :experience-id="bookingExperienceId"
              :whatsapp-href="whatsapp"
            >

            <div v-if="!bookingPreview && !bookingLive">
              <h2>{{ t('Consulta disponibilidad', 'Check availability') }}</h2>
              <p>{{ t('Las reservas online aún no están habilitadas. Escríbenos para planificar tu salida.', 'Online bookings are not open yet. Contact us to plan your trip.') }}</p>
              <a class="primary-button" :href="whatsapp" target="_blank" rel="noopener noreferrer">{{ t('Consultar por WhatsApp', 'Ask on WhatsApp') }}</a>
            </div>

            <p v-else-if="bookingLoading">
              {{ t(
                'Consultando disponibilidad...',
                'Checking availability...'
              ) }}
            </p>

            <div v-else-if="bookingUnavailable">
              <h2>{{ t('Consulta disponibilidad', 'Check availability') }}</h2>
              <p>{{ t('Esta experiencia no está disponible para reservas online en este momento. Escríbenos para planificar tu salida.', 'Online bookings are not available for this experience right now. Contact us to plan your trip.') }}</p>
              <a class="primary-button" :href="whatsapp" target="_blank" rel="noopener noreferrer">{{ t('Consultar por WhatsApp', 'Ask on WhatsApp') }}</a>
            </div>

            <div v-else-if="bookingError" role="alert">
              <p>
                {{ t(
                  'No pudimos conectar con el sistema de reservas.',
                  'Unable to connect to the booking system.'
                ) }}
              </p>

              <button
                type="button"
                class="primary-button"
                @click="loadBookingExperience"
              >
                {{ t('Reintentar', 'Try again') }}
              </button>
            </div>

            <TourBookingForm
              v-else-if="bookingExperience"
              :experience="bookingExperience"
              :whatsapp-href="whatsapp"
              @continue="bookingSelectionReady = true"
              @change="bookingSelectionReady = false"
            />

            <p
              v-if="bookingSelectionReady"
              class="booking-selection-notice"
              role="status"
            >
              {{ t(
                'Selección correcta. Todavía no se ha creado una reserva.',
                'Selection successful. No booking has been created yet.'
              ) }}
            </p>

            </BookingRecovery>

          </template>

          <template v-else>

          <p class="eyebrow">SUR CAMINANTES</p>

          <h2>{{ t('Planifica tu salida', 'Plan your outing') }}</h2>

          <p>
            {{ t(
              'Consulta las próximas fechas, disponibilidad y precios de esta experiencia.',
              'Ask about upcoming dates, availability and prices for this experience.'
            ) }}
          </p>

          <div class="payment-note">
            <strong>{{ t('Atención personalizada', 'Personalised service') }}</strong>
            <span>
              {{ t(
                'Nuestro equipo te ayudará a coordinar tu experiencia.',
                'Our team will help you arrange your experience.'
              ) }}
            </span>
          </div>

          <a
            class="primary-button"
            :href="whatsapp"
            target="_blank"
            rel="noopener noreferrer"
          >
            {{ t('Consultar disponibilidad', 'Check availability') }} ↗
          </a>

          <a class="back-button" href="/#experiencias">
            {{ t('Ver otras experiencias', 'Explore other experiences') }}
          </a>

        </template>
        </aside>

      </div>
    </main>

    <footer>
      SUR CAMINANTES · FUTALEUFÚ
    </footer>


    <ClientOnly>
      <MobileBookingBar
        v-if="tour"
        :price="bookingPrice"
        :whatsapp-href="whatsapp"
        :whatsapp-label="t('Consultar por WhatsApp', 'Ask on WhatsApp')"
        :label="t('Reservar', 'Book now')"
        :from-label="bookingPreview
          ? t('Prueba · Desde', 'Test · From')
          : t('Desde', 'From')"
        :person-label="t('Por persona', 'Per person')"
        :fallback-label="t('Consultar precio', 'Check price')"
      />
    </ClientOnly>
</div>
</template>

<style scoped>
:global(body:has(.tour-page)) {
  margin: 0;
  padding: 0;
}

.tour-page,
.tour-page * {
  box-sizing: border-box;
}

.tour-page {
  background: #f9f2e3;
  color: #3d1e07;
  min-height: 100vh;
  font-family: Manrope, Arial, sans-serif;
}

.tour-hero {
  background-image:
    linear-gradient(90deg, #23160dc9, #23160d18),
    var(--tour-cover);
  background-size: cover;
  background-position: var(--tour-position, center);
  min-height: 480px;
  display: flex;
  align-items: center;
  color: #fff7e5;
}

.hero-content,
.tour-container {
  max-width: 1400px;
  width: 100%;
  margin: auto;
  padding-left: 5%;
  padding-right: 5%;
}

.hero-content {
  padding-top: 55px;
  padding-bottom: 85px;
}

.breadcrumb {
  text-decoration: none;
  color: inherit;
  font-size: 13px;
}

.category,
.eyebrow {
  font-weight: 800;
  font-size: 11px;
  letter-spacing: 2px;
}

.category {
  color: #f3c570;
  text-transform: uppercase;
  margin-top: 36px;
}

h1 {
  max-width: 950px;
  font: 400 clamp(48px, 7vw, 100px)/1 'Instrument Serif', Georgia, serif;
  margin: 18px 0 26px;
}

.hero-description {
  max-width: 670px;
  font-size: 17px;
  line-height: 1.8;
}

.hero-facts {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 25px;
}

.hero-facts span {
  border: 1px solid #ffffff70;
  background: #291b1270;
  padding: 10px 16px;
  border-radius: 30px;
  font-size: 12px;
}

.tour-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(300px, 410px);
  gap: clamp(25px, 6vw, 85px);
  align-items: start;
}

.tour-content {
  padding: 48px 0 70px;
}

.tour-content section + section {
  margin-top: 45px;
}

.tour-content .eyebrow {
  color: #a36d2a;
}

.tour-content h2 {
  font: 400 38px/1.2 'Instrument Serif', Georgia, serif;
  margin: 12px 0 20px;
}

.tour-content p:not(.eyebrow) {
  font-size: 16px;
  line-height: 1.9;
}

.facts-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.facts-grid div {
  background: #f1e7d2;
  border-radius: 8px;
  padding: 20px;
  display: grid;
  gap: 8px;
}

.facts-grid span {
  font-size: 11px;
  color: #77604b;
  text-transform: uppercase;
  letter-spacing: .5px;
}

.facts-grid strong {
  font-size: 14px;
}

.reserve-panel {
  position: relative;
  z-index: 1;
  margin-top: -55px;
  padding: 30px;
  background: #fffdf7;
  border: 1px solid #e1d5bf;
  border-radius: 13px;
  box-shadow: 0 18px 42px #3d1e071a;
  scroll-margin-top: 28px;
}

.reserve-panel .eyebrow {
  color: #a36d2a;
}

.reserve-panel h2 {
  font-size: 27px;
  margin: 15px 0;
}

.reserve-panel p {
  font-size: 14px;
  line-height: 1.7;
}

.payment-note {
  display: grid;
  gap: 8px;
  font-size: 12px;
  line-height: 1.6;
  background: #f4ebda;
  padding: 16px;
  border-radius: 8px;
  margin: 24px 0;
}

.primary-button,
.back-button {
  display: block;
  text-align: center;
  text-decoration: none;
  color: #3d1e07;
  padding: 16px 12px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 800;
}

.primary-button {
  background: #e5a519;
}

.primary-button:hover {
  background: #ffc85e;
}

.back-button {
  margin-top: 12px;
  border: 1px solid #d7c7aa;
}

footer {
  background: #39261f;
  color: #fff7e5;
  text-align: center;
  padding: 40px 20px;
  font-size: 12px;
  letter-spacing: 1.5px;
}

@media (min-width: 601px) and (max-width: 1024px) {
  .tour-hero.cms-hero {
    background-image: linear-gradient(90deg, #23160dc9, #23160d18), var(--tour-cover-tablet);
    background-position: var(--tour-position-tablet, center);
  }
}
@media (max-width: 800px) {
  .tour-hero {
    background-image:
      linear-gradient(90deg, #23160dc9, #23160d18),
      var(--tour-cover-mobile);
    background-position: var(--tour-position-mobile, center);
    min-height: 380px;
  }

  .tour-layout {
    grid-template-columns: minmax(0, 1fr);
    gap: 20px;
  }

  .tour-content {
    padding: 30px 0 10px;
  }

  .reserve-panel {
    margin: 0 0 35px;
    padding: 24px;
  }

}

@media (max-width: 600px) {
  .tour-hero {
    background-image: linear-gradient(90deg, #23160dc9, #23160d18), var(--tour-cover-mobile);
    background-position: var(--tour-position-mobile, center);
  }
}
@media (max-width: 450px) {
  .facts-grid {
    grid-template-columns: 1fr;
  }
}

.hero-facts span {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  backdrop-filter: blur(5px);
}

.hero-facts svg {
  width: 21px;
  height: 21px;
  fill: none;
  stroke: #e5b34f;
  stroke-width: 1.6;
  stroke-linecap: round;
  stroke-linejoin: round;
  flex-shrink: 0;
}

@media (max-width: 800px) {
  #reserva {
    scroll-margin-top: 100px;
  }

  .reserve-panel {
    margin-bottom: calc(
      115px + env(safe-area-inset-bottom, 0px)
    );
  }
}

.fact-icon {
  display: none;
}

@media (max-width: 1050px) {
  #reserva {
    scroll-margin-top: 86px;
  }
}

@media (max-width: 800px) {
  .facts-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }

  .facts-grid div {
    padding: 15px 12px;
    align-content: start;
    border-radius: 10px;
    border: 1px solid #eadcc3;
    background: #fffaf0;
  }

  .facts-grid span {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 7px;
    font-size: 10px;
    font-weight: 700;
  }

  .facts-grid strong {
    font-size: 13px;
    line-height: 1.6;
    overflow-wrap: anywhere;
  }

  .fact-icon {
    display: block;
    width: 24px;
    height: 24px;
    fill: none;
    stroke: #a8782b;
    stroke-width: 1.6;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .hero-facts {
    gap: 8px;
  }

  .hero-facts span {
    padding: 9px 12px;
  }
}

@media (max-width: 340px) {
  .facts-grid {
    grid-template-columns: 1fr;
  }
}

.booking-preview-notice {
  background: #fff0c7;
  border: 1px solid #dfbe70;
  border-radius: 9px;
  padding: 13px;
  margin-bottom: 20px;
  font-size: 12px;
}

.booking-preview-notice p {
  margin: 7px 0 0;
  font-size: 12px;
}

.booking-selection-notice {
  background: #e8f0e2;
  color: #41653b;
  padding: 13px;
  border-radius: 8px;
}

.reserve-panel button {
  cursor: pointer;
}

.experience-title {
  max-width: 950px;
  margin: 18px 0 26px;
  font-family: Anton, sans-serif;
  font-size: clamp(40px, 5vw, 78px);
  font-weight: 400;
  line-height: 1.08;
  letter-spacing: -.4px;
}

.experience-title span {
  display: block;
  text-transform: uppercase;
  color: #fff2df;
}

.experience-title em {
  display: block;
  font-family: 'Instrument Serif', Georgia, serif;
  font-weight: 400;
  font-style: italic;
  color: #f9c76d;
  letter-spacing: 0;
}

@media (max-width: 768px) {
  .experience-title {
    font-size: clamp(32px, 8vw, 47px);
    margin: 16px 0 20px;
    line-height: 1.12;
  }
}


@media (min-width: 1101px) {
  .reserve-panel {
    margin-top: -150px;
    padding: 25px;
    border-radius: 18px;
  }

  .hero-content .experience-title,
  .hero-description,
  .hero-facts {
    max-width: min(670px, calc(100% - 440px));
  }
}

.booking-preview-notice {
  padding: 10px 12px;
  margin: 0 0 14px;
  border-radius: 8px;
  font-size: 11px;
}

.booking-preview-notice p {
  font-size: 11px;
  line-height: 1.5;
  margin: 5px 0 0;
}

@media (max-width: 800px) {
  .reserve-panel {
    margin-top: 0;
  }
}

/* The published focal point and zoom are applied to the photo layer only.
   Background cover remains unchanged for the static catalogue. */
.tour-hero.cms-hero {
  position:relative; isolation:isolate; overflow:hidden; background:#473e34;
  --cms-cover:var(--tour-cover);
  --cms-position:var(--tour-position,50% 50%);
  --cms-zoom:var(--tour-zoom,1);
}
.tour-hero.cms-hero::before,.tour-hero.cms-hero::after {
  content:""; position:absolute; inset:0; z-index:-1; pointer-events:none;
}
.tour-hero.cms-hero::before {
  background-image:var(--cms-cover); background-size:cover;
  background-position:var(--cms-position);
  transform:scale(var(--cms-zoom)); transform-origin:var(--cms-position);
}
.tour-hero.cms-hero::after {
  background:linear-gradient(90deg,#23160dc9,#23160d18);
}
@media(min-width:601px) and (max-width:1024px) {
  .tour-hero.cms-hero {
    --cms-cover:var(--tour-cover-tablet);
    --cms-position:var(--tour-position-tablet,50% 50%);
    --cms-zoom:var(--tour-zoom-tablet,1);
  }
}
@media(max-width:600px) {
  .tour-hero.cms-hero {
    --cms-cover:var(--tour-cover-mobile);
    --cms-position:var(--tour-position-mobile,50% 50%);
    --cms-zoom:var(--tour-zoom-mobile,1);
  }
}
</style>
