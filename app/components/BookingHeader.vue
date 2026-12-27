<script setup lang="ts">
import LanguageSwitcher from '~/components/LanguageSwitcher.vue'

const props = withDefaults(defineProps<{ reserveHref?: string }>(), {
  reserveHref: '/#experiencias',
})

const lang = useState<'es' | 'en'>('site-language', () => 'es')
const t = (es: string, en: string) =>
  lang.value === 'en' ? en : es

const menuOpen = ref(false)

async function goToReserve(event: MouseEvent) {
  menuOpen.value = false

  if (!props.reserveHref.startsWith('#')) return

  const panel = document.getElementById(
    props.reserveHref.slice(1)
  )

  if (!panel) return

  event.preventDefault()
  await nextTick()

  panel.scrollIntoView({
    behavior: window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches ? 'auto' : 'smooth',
    block: 'start'
  })
}
</script>

<template>
  <header
    class="sur-booking-header"
    :class="{ 'is-open': menuOpen }"
    @keydown.esc="menuOpen = false"
  >
    <div class="header-inner">

      <a class="brand" href="/">SUR CAMINANTES</a>

      <nav
        id="booking-navigation"
        @click="menuOpen = false"
        :aria-label="t('Menú principal', 'Main navigation')">
        <a href="/#experiencias">
          {{ t('Experiencias', 'Experiences') }}
        </a>
        <a href="/que-hacer-en-futaleufu.html">
          {{ t('Qué hacer', 'Things to do') }}
        </a>
        <a href="/como-llegar-a-futaleufu.html">
          {{ t('Cómo llegar', 'How to get here') }}
        </a>
        <a href="/clima-en-futaleufu.html">
          {{ t('Clima', 'Weather') }}
        </a>
        <a href="/#equipo">
          {{ t('Conócenos', 'About us') }}
        </a>
      </nav>

      <div class="header-actions">
        <div class="language-slot">
          <LanguageSwitcher />
        </div>

        <a
          class="reserve-button"
          :href="reserveHref"
          @click="goToReserve"
        >
          <span class="desktop-label">
            {{ t('Reservar experiencia', 'Book an experience') }}
          </span>
          <span class="mobile-label">
            {{ t('Reservar', 'Book now') }}
          </span>
        </a>

        <button
          type="button"
          class="menu-toggle"
          :aria-expanded="menuOpen"
          aria-controls="booking-navigation"
          :aria-label="menuOpen
            ? t('Cerrar menú', 'Close menu')
            : t('Abrir menú', 'Open menu')"
          @click="menuOpen = !menuOpen"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path
              v-if="menuOpen"
              d="M6 6l12 12M18 6L6 18"
            />
            <path v-else d="M4 8h16M4 16h16"/>
          </svg>
        </button>
      </div>

    </div>
  </header>
</template>

<style scoped>
.sur-booking-header {
  background: #39261f;
  color: #fff7e5;
  font-family: Manrope, sans-serif;
}

.header-inner {
  max-width: 1600px;
  min-height: 76px;
  margin: auto;
  padding: 16px 4%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 25px;
}

.brand {
  font: 400 19px Anton, sans-serif;
  letter-spacing: .8px;
  white-space: nowrap;
}

a {
  color: inherit;
  text-decoration: none;
}

nav {
  display: flex;
  align-items: center;
  gap: 24px;
}

nav a {
  font-size: 10px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 1.1px;
  white-space: nowrap;
}

nav a:hover {
  color: #eab139;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.reserve-button {
  background: #e5a519;
  color: #39261f;
  padding: 14px 19px;
  border-radius: 30px;
  font-size: 11px;
  font-weight: 800;
  white-space: nowrap;
}

.reserve-button:hover {
  background: #ffc85e;
}


.menu-toggle,
.mobile-label {
  display: none;
}

@media (max-width: 1100px) {
  .sur-booking-header {
    position: sticky;
    top: 0;
    z-index: 1100;
    box-shadow: 0 4px 18px #39261f22;
  }

  .header-inner {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto auto;
    align-items: center;
    gap: 10px;
    min-height: 68px;
    padding: 10px 16px;
    box-sizing: border-box;
  }

  .brand {
    grid-column: 1;
    grid-row: 1;
    font-size: 17px;
    letter-spacing: .5px;
  }

  .header-actions {
    display: contents;
  }

  .desktop-label {
    display: none;
  }

  .mobile-label {
    display: inline;
  }

  .reserve-button {
    grid-column: 2;
    grid-row: 1;
    display: flex;
    align-items: center;
    min-height: 44px;
    box-sizing: border-box;
    padding: 10px 14px;
    border-radius: 10px;
  }

  .menu-toggle {
    grid-column: 3;
    grid-row: 1;
    display: grid;
    place-items: center;

    width: 44px;
    height: 44px;

    border: 1px solid #ffffff55;
    border-radius: 50%;
    background: transparent;
    color: #fff7e5;
    cursor: pointer;
  }

  .menu-toggle svg {
    width: 24px;
    height: 24px;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.6;
    stroke-linecap: round;
  }

  nav {
    grid-column: 1 / -1;
    grid-row: 2;
    display: none;
    width: 100%;
    gap: 0;
    border-top: 1px solid #ffffff22;
  }

  .is-open nav {
    display: grid;
  }

  nav a {
    padding: 16px 5px;
    font-size: 12px;
    border-bottom: 1px solid #ffffff18;
  }

  .language-slot {
    display: none;
    grid-column: 1 / -1;
    grid-row: 3;
  }

  .is-open .language-slot {
    display: flex;
    padding: 8px 0;
  }
}

/* SUR CAMINANTES: UNIFICACION MENU ESCRITORIO */

@media (min-width: 1101px) {

  .header-inner {
    width: 100%;
    max-width: none;
    min-height: 90px;
    margin: 0;
    padding: 16px 3.2%;
    box-sizing: border-box;
    justify-content: flex-start;
    gap: 28px;
  }

  .brand {
    font-size: 20px;
    letter-spacing: .8px;
    flex-shrink: 0;
  }

  nav {
    margin-left: auto;
    gap: clamp(18px, 1.65vw, 30px);
  }

  nav a {
    font-size: 11px;
    font-weight: 800;
    letter-spacing: 1.6px;
  }

  .header-actions {
    gap: clamp(14px, 1.65vw, 28px);
    flex-shrink: 0;
  }

  .reserve-button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-height: 44px;
    padding: 13px 20px;
    box-sizing: border-box;
    font-size: 12px;
    font-weight: 800;
    letter-spacing: .7px;
    border-radius: 999px;
  }

  .reserve-button:focus-visible {
    outline: 2px solid #fff2df;
    outline-offset: 3px;
  }
}

@media (min-width: 1101px) and (max-width: 1250px) {

  .header-inner {
    padding-inline: 2%;
    gap: 16px;
  }

  nav {
    gap: 14px;
  }

  nav a {
    font-size: 10px;
    letter-spacing: .7px;
  }

  .header-actions {
    gap: 12px;
  }
}

</style>
