<script setup lang="ts">
const props = defineProps<{
  photos: string[]
  name: string
  lang: 'es' | 'en'
}>()

const viewer = ref<HTMLDialogElement | null>(null)
const index = ref(0)
const opened = ref(false)
const photo = computed(() => props.photos[index.value])
const t = (es: string, en: string) => props.lang === 'en' ? en : es
let trigger: HTMLButtonElement | null = null
let overflow: { html: string, body: string } | null = null
let touch: { x: number, y: number } | null = null

function lockScroll() {
  if (overflow) return
  overflow = {
    html: document.documentElement.style.overflow,
    body: document.body.style.overflow,
  }
  document.documentElement.style.overflow = 'hidden'
  document.body.style.overflow = 'hidden'
}

function unlockScroll() {
  if (!overflow) return
  document.documentElement.style.overflow = overflow.html
  document.body.style.overflow = overflow.body
  overflow = null
}

function openViewer(position: number, event: MouseEvent) {
  if (!viewer.value || viewer.value.open || !props.photos[position]) return
  index.value = position
  trigger = event.currentTarget as HTMLButtonElement
  viewer.value.showModal()
  opened.value = true
  lockScroll()
}

function closeViewer() {
  if (viewer.value?.open) viewer.value.close()
}

function afterClose() {
  opened.value = false
  touch = null
  unlockScroll()
  const previous = trigger
  trigger = null
  if (previous?.isConnected) previous.focus({ preventScroll: true })
}

function movePhoto(step: number) {
  const count = props.photos.length
  if (count < 2) return
  index.value = (index.value + step + count) % count
}

function startTouch(event: TouchEvent) {
  touch = event.touches.length === 1
    ? { x: event.touches[0]!.clientX, y: event.touches[0]!.clientY }
    : null
}

function endTouch(event: TouchEvent) {
  const start = touch
  touch = null
  const end = event.changedTouches[0]
  if (!start || !end || event.touches.length) return
  const dx = end.clientX - start.x
  const dy = end.clientY - start.y
  if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
    movePhoto(dx < 0 ? 1 : -1)
  }
}

onBeforeUnmount(() => {
  trigger = null
  if (viewer.value?.open) viewer.value.close()
  unlockScroll()
})
</script>

<template>
  <div class="photo-grid">
    <button
      v-for="(src, position) in photos"
      :key="position + ':' + src"
      type="button"
      class="photo-thumbnail"
      :aria-label="`${t('Ampliar fotografía', 'Open photo')} ${position + 1} ${t('de', 'of')} ${photos.length}`"
      @click="openViewer(position, $event)"
    >
      <img :src="src" :alt="`${name} · ${position + 1}`" loading="lazy" />
      <span class="photo-expand" aria-hidden="true">+</span>
    </button>
  </div>

  <dialog
    ref="viewer"
    class="photo-viewer"
    :aria-label="t('Galería de fotografías', 'Photo gallery')"
    @click.self="closeViewer"
    @cancel.prevent="closeViewer"
    @close="afterClose"
    @keydown.left.prevent="movePhoto(-1)"
    @keydown.right.prevent="movePhoto(1)"
  >
    <div class="photo-toolbar">
      <span class="photo-counter" role="status" aria-live="polite">
        {{ index + 1 }} / {{ photos.length }}
      </span>
      <button
        type="button"
        class="photo-control photo-close"
        :aria-label="t('Cerrar galería', 'Close gallery')"
        autofocus
        @click="closeViewer"
      >×</button>
    </div>

    <div
      class="photo-stage"
      @click.self="closeViewer"
      @touchstart.passive="startTouch"
      @touchend.passive="endTouch"
      @touchcancel="touch = null"
    >
      <img
        v-if="opened && photo"
        :key="photo"
        :src="photo"
        :alt="`${name} · ${index + 1}`"
        draggable="false"
      />
    </div>

    <div v-if="photos.length > 1" class="photo-navigation">
      <button
        type="button"
        class="photo-control"
        :aria-label="t('Fotografía anterior', 'Previous photo')"
        @click="movePhoto(-1)"
      >‹</button>
      <button
        type="button"
        class="photo-control"
        :aria-label="t('Fotografía siguiente', 'Next photo')"
        @click="movePhoto(1)"
      >›</button>
    </div>
  </dialog>
</template>

<style scoped>
.photo-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.photo-thumbnail {
  position: relative;
  display: block;
  width: 100%;
  padding: 0;
  border: 0;
  border-radius: 9px;
  overflow: hidden;
  background: #efe4ce;
  cursor: zoom-in;
}

.photo-thumbnail img {
  display: block;
  width: 100%;
  height: 235px;
  object-fit: cover;
}

.photo-thumbnail:focus-visible,
.photo-control:focus-visible {
  outline: 3px solid #ffcc74;
  outline-offset: 3px;
}

.photo-expand {
  position: absolute;
  right: 10px;
  bottom: 10px;
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border: 1px solid #ffffff80;
  border-radius: 50%;
  background: #23160dc9;
  color: #fff;
  font: 400 24px/1 Manrope, Arial, sans-serif;
  pointer-events: none;
}

.photo-viewer {
  position: fixed;
  inset: 0;
  width: 100%;
  max-width: none;
  height: 100%;
  height: 100dvh;
  max-height: none;
  margin: 0;
  padding: max(12px, env(safe-area-inset-top)) max(16px, env(safe-area-inset-right))
    max(12px, env(safe-area-inset-bottom)) max(16px, env(safe-area-inset-left));
  border: 0;
  background: #160f0beb;
  color: #fffdf7;
  box-sizing: border-box;
  overflow: hidden;
  overscroll-behavior: contain;
  font-family: Manrope, Arial, sans-serif;
}

.photo-viewer[open] {
  display: grid;
  grid-template-rows: auto minmax(0, 1fr) auto;
  gap: 10px;
}

.photo-viewer::backdrop {
  background: #120c09;
}

.photo-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.photo-counter {
  color: #fffdf7;
  font-size: 14px;
  font-variant-numeric: tabular-nums;
}

.photo-control {
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
  padding: 0;
  border: 1px solid #ffffff65;
  border-radius: 50%;
  background: #ffffff12;
  color: #fffdf7;
  font: 400 32px/1 Arial, sans-serif;
  cursor: pointer;
}

.photo-control:hover {
  background: #ffffff28;
}

.photo-stage {
  min-width: 0;
  min-height: 0;
  display: grid;
  place-items: center;
  overflow: hidden;
  cursor: zoom-out;
}

.photo-stage img {
  display: block;
  width: auto;
  height: auto;
  max-width: 100%;
  max-height: 100%;
  min-width: 0;
  min-height: 0;
  object-fit: contain;
  cursor: default;
  user-select: none;
}

.photo-navigation {
  display: flex;
  justify-content: center;
  gap: 18px;
}

@media (max-width: 800px) {
  .photo-thumbnail img {
    height: 170px;
  }
}

@media (orientation: landscape) and (max-height: 450px) {
  .photo-viewer[open] {
    grid-template-rows: minmax(0, 1fr);
    grid-template-columns: minmax(0, 1fr) auto;
  }
  .photo-toolbar {
    position: absolute;
    top: max(12px, env(safe-area-inset-top));
    right: max(16px, env(safe-area-inset-right));
    gap: 12px;
    z-index: 1;
  }
  .photo-navigation {
    align-self: end;
    flex-direction: column;
  }
}

@media (prefers-reduced-motion: no-preference) {
  .photo-thumbnail img {
    transition: transform .2s ease;
  }
  @media (hover: hover) {
    .photo-thumbnail:hover img {
      transform: scale(1.035);
    }
  }
}
</style>
