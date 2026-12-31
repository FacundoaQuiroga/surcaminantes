<script setup lang="ts">
const config = useRuntimeConfig()

if (
  !import.meta.dev &&
  config.public.bookingCompanySlug !== 'sur-caminantes'
) {
  throw createError({ statusCode: 404 })
}
const route = useRoute()
const experience = Number(route.query.experience)
const reservation = Number(route.query.reservation)
if (!Number.isSafeInteger(experience) || experience < 1 || !Number.isSafeInteger(reservation) || reservation < 1) {
  throw createError({ statusCode: 404 })
}
useHead({ title: 'Estado del pago | Sur Caminantes', meta: [{ name: 'robots', content: 'noindex, nofollow' }] })
const lang = useState<'es' | 'en'>('site-language', () => 'es')
</script>

<template>
  <div class="payment-return">
    <BookingHeader />
    <main>
      <a href="/">{{ lang === 'en' ? '← Back to home' : '← Volver al inicio' }}</a>
      <h1>{{ lang === 'en' ? 'Your booking' : 'Tu reserva' }}</h1>
      <BookingRecovery :enabled="true" :experience-id="experience" :initial-reservation-id="reservation"
        :standalone="true" :allow-new="false" whatsapp-href="https://wa.me/56967751739">
        <p>{{ lang === 'en' ? 'Your booking is not available in this browser.' : 'No encontramos la reserva en este navegador.' }}</p>
      </BookingRecovery>
    </main>
  </div>
</template>

<style scoped>

:global(body:has(.payment-return)) {
  margin: 0;
  padding: 0;
  background: #f9f2e3;
}

.payment-return { min-height: 100vh; background: #f9f2e3; color: #3d1e07; font-family: Manrope, sans-serif; }
main { max-width: 680px; margin: auto; padding: 36px 18px 80px; }
h1 { font: 400 clamp(28px, 5vw, 48px)/1.1 'Instrument Serif', Georgia, serif; }
a { color: inherit; }
</style>
