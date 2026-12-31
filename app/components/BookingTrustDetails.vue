<script setup lang="ts">
import { webpayCheckoutAllowed } from '~/utils/webpayPolicy'

const props = defineProps<{
  whatsappHref: string
  webpayAvailable?: boolean
}>()

const lang = useState<'es' | 'en'>(
  'site-language', () => 'es'
)

const t = (es: string, en: string) =>
  lang.value === 'en' ? en : es

const config = useRuntimeConfig()

const webpaySandbox = import.meta.dev

const webpayAvailable = computed(() =>
  props.webpayAvailable === true &&
  String(config.public.bookingEnabled) === 'true' &&
  webpayCheckoutAllowed(
    webpaySandbox,
    config.public.bookingWebpayEnabled,
    config.public.bookingCompanySlug
  )
)

const showWebpayPreview = computed(() =>
  webpaySandbox || webpayAvailable.value
)
</script>

<template>
  <section class="booking-trust">

    <div class="payment-methods">
      <h3>
        {{ t('Métodos de pago', 'Payment methods') }}
      </h3>

      <div class="method">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M3 9l9-5 9 5v2H3Z"/>
          <path d="M6 11v7M12 11v7M18 11v7M3 21h18"/>
        </svg>

        <div>
          <strong>
            {{ t('Transferencia bancaria', 'Bank transfer') }}
          </strong>
          <small>
            {{ t('Método disponible', 'Available payment method') }}
          </small>
        </div>
      </div>

      <div v-if="showWebpayPreview" class="method"
        :class="{ future: !webpayAvailable }">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="3" y="5" width="18" height="14" rx="2"/>
          <path d="M3 10h18M7 15h4"/>
        </svg>

        <div>
          <strong>Webpay</strong>
          <small>
            {{ webpayAvailable
              ? (webpaySandbox
                ? t('Ambiente de pruebas', 'Test environment')
                : t('Débito y crédito', 'Debit and credit'))
              : t('Próximamente · No habilitado',
                  'Coming soon · Not available') }}
          </small>
        </div>
      </div>
    </div>

    <div class="booking-condition">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 3l8 3v6c0 5-8 9-8 9s-8-4-8-9V6Z"/>
        <path d="m8 12 3 3 5-6"/>
      </svg>

      <p>
        {{ t(
          'Reserva sujeta a disponibilidad. Confirmaremos tu cupo después de verificar el anticipo.',
          'Booking subject to availability. Your place will be confirmed after we verify your deposit.'
        ) }}
      </p>
    </div>

    <div class="booking-condition">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M6 17a4 4 0 0 1 0-8 6 6 0 0 1 11-1 4 4 0 0 1 1 8H6Z"/>
        <path d="M8 20l1-2M14 20l1-2"/>
      </svg>

      <p>
        {{ t(
          'Si el clima impide la salida, te contactaremos para coordinar alternativas.',
          'If weather prevents the outing, we will contact you to discuss alternatives.'
        ) }}
      </p>
    </div>

    <a
      v-if="whatsappHref"
      class="help-whatsapp"
      :href="whatsappHref"
      target="_blank"
      rel="noopener noreferrer"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M21 11.5a9 9 0 0 1-13 8L3 21l1.5-5a9 9 0 1 1 16.5-4.5Z"/>
        <path d="M9 8c-2 4 4 9 7 6"/>
      </svg>

      {{ t('¿Dudas? Escríbenos por WhatsApp',
           'Questions? Contact us on WhatsApp') }}
    </a>

  </section>
</template>

<style scoped>
.booking-trust {
  display: grid;
  gap: 15px;
  margin-top: 22px;
}

.payment-methods {
  display: grid;
  gap: 9px;
  background: #f1ebdd;
  border-radius: 12px;
  padding: 15px;
}

.payment-methods h3 {
  font-size: 13px;
  margin: 0 0 4px;
}

.method {
  display: flex;
  align-items: center;
  gap: 12px;
  background: #fffdf7;
  border: 1px solid #e4dac8;
  border-radius: 8px;
  padding: 11px;
}

.method div {
  display: grid;
  gap: 3px;
}

.method strong {
  font-size: 13px;
}

.method small {
  color: #665b4a;
  font-size: 11px;
}

.future {
  background: transparent;
}

.booking-trust svg {
  width: 21px;
  height: 21px;
  fill: none;
  stroke: #467553;
  stroke-width: 1.5;
  stroke-linecap: round;
  stroke-linejoin: round;
  flex-shrink: 0;
}

.booking-condition {
  display: flex;
  align-items: flex-start;
  gap: 10px;
}

.booking-condition p {
  margin: 0;
  font-size: 12px;
  line-height: 1.65;
}

.help-whatsapp {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  min-height: 48px;
  padding: 12px;
  border: 1px solid #d9ceb9;
  border-radius: 12px;
  color: #39261f;
  text-decoration: none;
  font-size: 12px;
  font-weight: 800;
  text-align: center;
  transition: border-color .2s, background .2s;
}

.help-whatsapp:hover {
  border-color: #467553;
  background: #edf3e9;
}

.help-whatsapp:focus-visible {
  outline: 2px solid #467553;
  outline-offset: 3px;
}
</style>
