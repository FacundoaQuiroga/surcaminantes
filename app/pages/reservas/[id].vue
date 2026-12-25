<script setup lang="ts">
import BookingHeader from '~/components/BookingHeader.vue'
import TourBookingForm from '~/components/TourBookingForm.vue'
import type { BookingExperience } from '~/composables/useBookingApi'

if (!import.meta.dev) {
  throw createError({
    statusCode: 404,
    statusMessage: 'Not Found'
  })
}

const route = useRoute()
const config = useRuntimeConfig()
const experienceId = Number(route.params.id)

if (!Number.isSafeInteger(experienceId) || experienceId < 1) {
  throw createError({
    statusCode: 404,
    statusMessage: 'Experiencia no encontrada'
  })
}

const api = useBookingApi()
const lang = useState<'es' | 'en'>(
  'site-language',
  () => 'es'
)

const experiences = ref<BookingExperience[]>([])
const selected = computed(() =>
  experiences.value[0] ?? null
)

const loading = ref(true)
const catalogError = ref(false)
const selectionReady = ref(false)

const t = (es: string, en: string) =>
  lang.value === 'en' ? en : es

const displayDescription = computed(() => {
  if (
    lang.value === 'en' &&
    config.public.bookingCompanySlug === 'empresa-demo' &&
    experienceId === 4
  ) {
    return 'Moderate-difficulty hike with birdwatching and wildlife.'
  }

  return selected.value?.description ?? ''
})

async function loadCatalog() {
  loading.value = true
  catalogError.value = false
  selectionReady.value = false

  try {
    experiences.value = [
      await api.getExperience(experienceId)
    ]
  } catch {
    catalogError.value = true
  } finally {
    loading.value = false
  }
}

onMounted(loadCatalog)

useHead(() => ({
  title: t('Reservas', 'Bookings') + ' | Sur Caminantes',
  meta: [
    { name: 'robots', content: 'noindex, nofollow' }
  ]
}))
</script>

<template>
  <div class="booking">

    <BookingHeader reserve-href="#reserva" />

    <section class="booking-hero">
      <div class="hero-inner">
        <a class="back-link" href="/reservas">
          ← {{ t('Explorar experiencias', 'Explore experiences') }}
        </a>

        <p class="eyebrow">FUTALEUFÚ · PATAGONIA CHILENA</p>
        <h1>{{ selected?.name || t('Descubre Futaleufú', 'Discover Futaleufú') }}</h1>

        <p class="hero-description">
          {{ t(
            'Reserva una experiencia guiada y descubre Futaleufú con nosotros.',
            'Book a guided experience and discover Futaleufú with us.'
          ) }}
        </p>
      </div>
    </section>

    <main class="booking-main">

      <p v-if="loading">
        {{ t('Cargando experiencias...', 'Loading experiences...') }}
      </p>

      <div v-else-if="catalogError" role="alert">
        <p>{{ t('No pudimos cargar las experiencias.', 'Unable to load experiences.') }}</p>
        <button type="button" class="retry" @click="loadCatalog">
          {{ t('Reintentar', 'Try again') }}
        </button>
      </div>

      <p v-else-if="!experiences.length">
        {{ t('No hay experiencias disponibles.', 'No experiences available.') }}
      </p>

      <div v-else class="booking-grid">

        <section class="experience-content">

          <template v-if="selected">
            <p class="eyebrow">{{ t('LA EXPERIENCIA', 'THE EXPERIENCE') }}</p>
            <h2>{{ selected.name }}</h2>
            <p class="description">{{ displayDescription }}</p>
          </template>



        </section>


        <aside
          v-if="selected"
          id="reserva"
          class="reservation-panel"
        >
          <TourBookingForm
            :experience="selected"
            @continue="selectionReady = true"
            @change="selectionReady = false"
          />

          <p
            v-if="selectionReady"
            class="selection-ready"
            role="status"
          >
            {{ t(
              'Selección lista. Prueba correcta. Todavía no se ha creado una reserva.',
              'Selection ready. Test successful. No booking has been created yet.'
            ) }}
          </p>
        </aside>

      </div>

    </main>

    <footer class="booking-footer">
      SUR CAMINANTES · FUTALEUFÚ
    </footer>

  </div>
</template>

<style scoped>

:global(body:has(.booking)) {
  margin: 0;
  padding: 0;
}

.booking,
.booking * {
  box-sizing: border-box;
}

.booking {
  min-height: 100vh;
  background: #f9f2e3;
  color: #3d1e07;
  font-family: Manrope, Arial, sans-serif;
}

.booking-nav {
  background: #3d1e07;
  color: #fff8e9;
}

.nav-inner {
  max-width: 1280px;
  margin: auto;
  padding: 18px 32px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
}

.brand {
  font-weight: 800;
  letter-spacing: 1px;
}

.nav-inner a {
  text-decoration: none;
  color: inherit;
}

.nav-inner nav {
  display: flex;
  gap: 32px;
  font-size: 14px;
  font-weight: 700;
}

.booking-hero {
  min-height: 410px;
  display: flex;
  align-items: center;
  color: #fff9ed;
  background:
    linear-gradient(90deg, rgba(40,24,12,.78), rgba(40,24,12,.16)),
    url('/assets/images/web-optimizadas/Cerro%20Bandera/_DSC3888.jpg')
    center 65% / cover no-repeat;
}

.hero-inner {
  width: 100%;
  max-width: 1280px;
  margin: auto;
  padding: 55px 32px 80px;
}

.back-link {
  color: inherit;
  text-decoration: none;
  font-size: 13px;
}

.eyebrow {
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 2.5px;
  margin-top: 34px;
}

.hero-inner h1 {
  font: 400 clamp(48px, 6vw, 84px)/1.02 'Instrument Serif', Georgia, serif;
  max-width: 850px;
  margin: 16px 0 22px;
}

.hero-description {
  max-width: 570px;
  line-height: 1.8;
  font-size: 16px;
}

.booking-main {
  max-width: 1280px;
  margin: auto;
  padding: 0 32px 80px;
}

.booking-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.25fr) minmax(350px, 440px);
  gap: clamp(30px, 6vw, 80px);
  align-items: start;
}

.experience-content {
  padding: 46px 0;
}

.experience-content .eyebrow {
  color: #947034;
}

.experience-content h2 {
  font: 400 clamp(38px, 4vw, 54px)/1.1 'Instrument Serif', Georgia, serif;
  text-transform: capitalize;
  margin: 16px 0 22px;
}

.description {
  font-size: 17px;
  line-height: 1.9;
  white-space: pre-line;
  max-width: 700px;
}

.reservation-panel {
  background: #fffdf7;
  border: 1px solid #e2d7c4;
  border-radius: 14px;
  padding: 26px;
  margin-top: -42px;
  position: relative;
  z-index: 1;
  box-shadow: 0 15px 40px #3d1e0715;
}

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

.experience-selector {
  margin-top: 45px;
}

.experience {
  display: flex;
  gap: 14px;
  justify-content: space-between;
  width: 100%;
  background: #fffaf0;
  border: 1px solid #d9cebb;
  padding: 16px;
  text-align: left;
  margin: 10px 0;
  border-radius: 8px;
  cursor: pointer;
  color: inherit;
  font: inherit;
}

.experience.active {
  border-color: #ae852d;
  background: #f2e7cc;
}

.booking-footer {
  background: #3d1e07;
  color: #f9f2e3;
  padding: 34px;
  font-size: 12px;
  letter-spacing: 1.5px;
  text-align: center;
}

.retry {
  padding: 12px 18px;
  cursor: pointer;
}

@media (max-width: 800px) {
  .nav-inner {
    padding: 16px 20px;
  }
  .nav-inner nav {
    display: none;
  }
  .booking-hero {
    min-height: 330px;
    background-position: center;
  }
  .hero-inner {
    padding: 40px 23px 45px;
  }
  .booking-main {
    padding: 0 20px 45px;
  }
  .booking-grid {
    grid-template-columns: minmax(0, 1fr);
    gap: 15px;
  }
  .experience-content {
    padding: 20px 0;
  }
  .reservation-panel {
    margin-top: 0;
    padding: 22px;
  }
}


#reserva {
  scroll-margin-top: 90px;
}

.selection-ready {
  padding: 14px;
  margin: 18px 0 0;
  color: #41653b;
  background: #eaf2e5;
  border-radius: 8px;
  font-size: 13px;
  line-height: 1.6;
}
</style>
