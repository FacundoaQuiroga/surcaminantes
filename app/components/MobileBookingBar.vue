<script setup lang="ts">
const props = defineProps<{
  price?: number | null
  whatsappHref?: string
  whatsappLabel?: string
  label: string
  fromLabel: string
  personLabel: string
  fallbackLabel: string
}>()

const panelVisible = ref(false)
let observer: IntersectionObserver | undefined

const formattedPrice = computed(() =>
  new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
    maximumFractionDigits: 0
  }).format(props.price ?? 0)
)

onMounted(() => {
  const panel = document.getElementById('reserva')

  if (!panel) return

  observer = new IntersectionObserver(
    ([entry]) => {
      panelVisible.value = entry.isIntersecting
    },
    {
      threshold: 0,
      rootMargin: '0px 0px -100px 0px'
    }
  )

  observer.observe(panel)
})

onBeforeUnmount(() => {
  observer?.disconnect()
})

function scrollToBooking() {
  const reducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches

  document.getElementById('reserva')?.scrollIntoView({
    behavior: reducedMotion ? 'auto' : 'smooth',
    block: 'start'
  })
}
</script>

<template>
  <Teleport to="body">
    <div
      v-show="!panelVisible"
      class="sc-mobile-booking"
    >
      <div class="sc-mobile-price">
        <template v-if="price != null && price > 0">
          <span>{{ fromLabel }}</span>
          <strong>{{ formattedPrice }}</strong>
          <small>{{ personLabel }}</small>
        </template>

        <strong v-else>{{ fallbackLabel }}</strong>
      </div>

      <a
        href="#reserva"
        class="sc-mobile-cta"
        @click.prevent="scrollToBooking"
      >
        {{ label }}
        <span aria-hidden="true">↓</span>
      </a>
    </div>
    <a
      v-if="whatsappHref"
      v-show="!panelVisible"
      class="sc-mobile-whatsapp"
      :href="whatsappHref"
      :aria-label="whatsappLabel"
      target="_blank"
      rel="noopener noreferrer"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M20.5 11.7a8.5 8.5 0 0 1-12.8 7.4L3 20.5l1.3-4.6A8.5 8.5 0 1 1 20.5 11.7Z"/>
        <path d="M9 7.5c-.5-.4-1.4.1-1.6.8-.7 3 3.2 7 6.3 7.3.9.1 2-.9 1.8-1.6-.2-.5-2-1.5-2.4-1.2l-.8.8c-1.5-.6-2.7-1.8-3.2-3.2l.7-.7c.4-.4-.4-1.9-.8-2.2Z"/>
      </svg>
    </a>
  </Teleport>
</template>

<style scoped>
.sc-mobile-booking {
  display: none;
}

@media (max-width: 800px) {
  .sc-mobile-booking {
    position: fixed;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;

    left: 12px;
    right: 12px;
    bottom: calc(10px + env(safe-area-inset-bottom, 0px));

    max-width: 540px;
    margin-inline: auto;
    padding: 12px 14px;

    background: #fffdf5;
    border: 1px solid #dfd3ba;
    border-radius: 16px;

    color: #392419;
    font-family: Manrope, sans-serif;
    box-shadow: 0 5px 30px #39241926;

    z-index: 1000;
    box-sizing: border-box;
  }

  .sc-mobile-price {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }

  .sc-mobile-price span,
  .sc-mobile-price small {
    font-size: 11px;
    color: #79634e;
  }

  .sc-mobile-price strong {
    font-size: 19px;
    line-height: 1.2;
    font-weight: 800;
  }

  .sc-mobile-cta {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 12px;

    min-height: 48px;
    padding: 0 18px;

    background: #e5a719;
    color: #392419;

    border-radius: 10px;
    font-size: 13px;
    font-weight: 800;
    text-decoration: none;
    white-space: nowrap;
  }

  .sc-mobile-cta:focus-visible {
    outline: 2px solid #392419;
    outline-offset: 3px;
  }
}

.sc-mobile-whatsapp {
  display: none;
}

@media (max-width: 800px) {
  .sc-mobile-whatsapp {
    position: fixed;
    right: max(
      12px,
      calc((100% - 540px) / 2)
    );
    bottom: calc(
      112px + env(safe-area-inset-bottom, 0px)
    );

    width: 50px;
    height: 50px;

    display: grid;
    place-items: center;

    background: #198e51;
    color: #fff;
    border-radius: 50%;

    box-shadow: 0 5px 18px #183c2529;
    z-index: 1001;
  }

  .sc-mobile-whatsapp svg {
    width: 29px;
    height: 29px;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.6;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .sc-mobile-whatsapp:focus-visible {
    outline: 2px solid #392419;
    outline-offset: 3px;
  }
}
</style>
