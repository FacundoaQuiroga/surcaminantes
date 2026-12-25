<script setup lang="ts">
import BookingHeader from '~/components/BookingHeader.vue'
import type { BookingExperience } from '~/composables/useBookingApi'

if (!import.meta.dev) {
  throw createError({ statusCode: 404, statusMessage: 'Not Found' })
}

const api = useBookingApi()
const lang = useState<'es' | 'en'>('site-language', () => 'es')
const experiences = ref<BookingExperience[]>([])
const loading = ref(true)
const error = ref(false)

const t = (es: string, en: string) =>
  lang.value === 'en' ? en : es

function money(value: string, currency: string) {
  return new Intl.NumberFormat(
    lang.value === 'en' ? 'en-US' : 'es-CL',
    {
      style: 'currency',
      currency,
      maximumFractionDigits: currency === 'CLP' ? 0 : 2,
    }
  ).format(Number(value))
}

async function load() {
  loading.value = true
  error.value = false

  try {
    experiences.value = await api.allExperiences()
  } catch {
    error.value = true
  } finally {
    loading.value = false
  }
}

onMounted(load)

useHead({
  title: 'Experiencias y reservas | Sur Caminantes',
  meta: [{ name: 'robots', content: 'noindex, nofollow' }],
})
</script>

<template>
  <div class="catalog-page">

    <BookingHeader />

    <section class="catalog-hero">
      <div class="hero-content">

        <a href="/">← {{ t('Volver al inicio', 'Back to home') }}</a>

        <p>FUTALEUFÚ · PATAGONIA CHILENA</p>

        <h1>
          {{ t('Elige tu', 'Choose your') }}
          <em>{{ t('experiencia.', 'experience.') }}</em>
        </h1>

        <p class="intro">
          {{ t(
            'Descubre nuestros recorridos y consulta las próximas salidas.',
            'Discover our trails and browse upcoming departures.'
          ) }}
        </p>

      </div>
    </section>

    <main>

      <h2>{{ t('Experiencias disponibles', 'Available experiences') }}</h2>

      <p v-if="loading">
        {{ t('Consultando experiencias...', 'Loading experiences...') }}
      </p>

      <div v-else-if="error" role="alert">
        <p>{{ t('No pudimos cargar las experiencias.', 'Unable to load experiences.') }}</p>
        <button type="button" @click="load">
          {{ t('Reintentar', 'Try again') }}
        </button>
      </div>

      <p v-else-if="!experiences.length">
        {{ t('No hay experiencias disponibles.', 'No experiences available.') }}
      </p>

      <div v-else class="catalog-grid">

        <article v-for="experience in experiences" :key="experience.id">

          <h3>{{ experience.name }}</h3>
          <p>{{ experience.description }}</p>

          <div class="card-bottom">

            <div v-if="experience.price_from !== null">
              <small>{{ t('Desde / persona', 'From / person') }}</small>

              <strong>
                {{ money(experience.price_from, experience.currency) }}
              </strong>
            </div>

            <a :href="`/reservas/${experience.id}`">
              {{ t('Ver experiencia', 'View experience') }} ↗
            </a>

          </div>

        </article>

      </div>

    </main>

  </div>
</template>

<style scoped>
:global(body:has(.catalog-page)) {
  margin: 0;
}

.catalog-page {
  min-height: 100vh;
  background: #f9f2e3;
  font-family: Manrope, sans-serif;
  color: #3d1e07;
}

.catalog-page * {
  box-sizing: border-box;
}

.catalog-hero {
  min-height: 380px;
  display: flex;
  align-items: center;
  color: #fff7e5;
  background:
    linear-gradient(90deg, #28180cbb, #28180c22),
    url('/assets/images/web-optimizadas/Cerro%20Bandera/_DSC3888.jpg')
    center 65% / cover no-repeat;
}

.hero-content {
  width: 100%;
  max-width: 1400px;
  margin: auto;
  padding: 45px 5%;
}

.hero-content a {
  color: inherit;
  text-decoration: none;
  font-size: 13px;
}

.hero-content > p:not(.intro) {
  letter-spacing: 2px;
  font-size: 11px;
  font-weight: 800;
  margin-top: 25px;
}

h1 {
  font: 400 clamp(46px, 7vw, 90px)/1.1 'Instrument Serif', Georgia, serif;
  margin: 18px 0;
}

h1 em {
  color: #efc373;
}

.intro {
  line-height: 1.7;
}

main {
  max-width: 1400px;
  margin: auto;
  padding: 44px 5% 80px;
}

h2 {
  font: 400 30px Anton, sans-serif;
  text-transform: uppercase;
}

.catalog-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 320px), 1fr));
  gap: 24px;
}

article {
  background: #fffaf0;
  border: 1px solid #d9cebb;
  border-radius: 12px;
  padding: 26px;
  display: flex;
  flex-direction: column;
}

article h3 {
  font: 400 38px 'Instrument Serif', Georgia, serif;
  margin: 0;
  text-transform: capitalize;
}

article p {
  line-height: 1.7;
  flex: 1;
}

.card-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding-top: 18px;
  border-top: 1px solid #e3d8c6;
}

.card-bottom small,
.card-bottom strong {
  display: block;
}

.card-bottom small {
  font-size: 11px;
  margin-bottom: 5px;
}

.card-bottom strong {
  font-size: 23px;
}

.card-bottom a {
  background: #e5a519;
  color: #3d1e07;
  padding: 14px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 800;
  text-decoration: none;
}

@media (max-width: 600px) {
  .catalog-hero {
    min-height: 300px;
  }

  article {
    padding: 20px;
  }
}
</style>
