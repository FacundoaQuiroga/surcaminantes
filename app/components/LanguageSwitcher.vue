<script setup lang="ts">
const lang = useState<'es'|'en'>('site-language', () => 'es')
const open = ref(false)
const root = ref<HTMLElement | null>(null)
const trigger = ref<HTMLButtonElement | null>(null)
const languages = [
  { code: 'es' as const, flag: '🇨🇱', label: 'Español' },
  { code: 'en' as const, flag: '🇬🇧', label: 'English' }
]
const choose = (value: 'es'|'en') => {
  lang.value = value
  open.value = false
  try { localStorage.setItem('sur-language', value) } catch {}
  document.documentElement.lang = value === 'es' ? 'es-CL' : 'en'
  window.dispatchEvent(new CustomEvent('sur-language-change', { detail: value }))
  trigger.value?.focus()
}
const outside = (event: PointerEvent) => {
  if (root.value && !root.value.contains(event.target as Node)) open.value = false
}
const close = () => { if (open.value) { open.value = false; trigger.value?.focus() } }
onMounted(() => {
  try { lang.value = localStorage.getItem('sur-language') === 'en' ? 'en' : 'es' } catch {}
  document.documentElement.lang = lang.value === 'es' ? 'es-CL' : 'en'
  window.dispatchEvent(new CustomEvent('sur-language-change', { detail: lang.value }))
  document.addEventListener('pointerdown', outside)
})
onBeforeUnmount(() => document.removeEventListener('pointerdown', outside))
</script>
<template>
  <div ref="root" class="sur-lang" translate="no" @keydown.esc.stop="close" @focusout="e => { if (!root?.contains(e.relatedTarget as Node)) open = false }">
    <button ref="trigger" type="button" class="lang-trigger" :aria-expanded="open" aria-controls="sur-language-options" aria-label="Idioma / Language" @click="open = !open">
      <span aria-hidden="true">{{ lang === 'es' ? '🇨🇱' : '🇬🇧' }}</span>
      <span>{{ lang.toUpperCase() }}</span>
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" :class="{ rotated: open }" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
    </button>
    <div v-if="open" id="sur-language-options" class="lang-panel" role="group" aria-label="Idiomas / Languages">
      <button v-for="item in languages" :key="item.code" type="button" :class="{ selected: lang === item.code }" :aria-pressed="lang === item.code" @click="choose(item.code)">
        <span aria-hidden="true">{{ item.flag }}</span><span>{{ item.label }}</span>
      </button>
    </div>
  </div>
</template>
<style scoped>
.sur-lang{position:relative;flex:none;display:inline-flex;line-height:1.2;letter-spacing:0;text-transform:none;font-family:var(--b,Arial,sans-serif);z-index:2}
.lang-trigger{display:flex;align-items:center;justify-content:center;gap:10px;min-height:44px;padding:10px 16px;border:1px solid #fff2df75;border-radius:999px;background:#ffffff0b;color:inherit;cursor:pointer;font:700 13px var(--b,Arial,sans-serif);white-space:nowrap}
.lang-trigger svg{transition:transform .18s}
.lang-trigger svg.rotated{transform:rotate(180deg)}
.lang-panel{position:absolute;top:calc(100% + 12px);right:0;width:190px;padding:7px;background:#fffaf1;color:#3d1e07;border:1px solid #e6dac8;border-radius:19px;box-shadow:0 14px 36px #1e100a35;display:grid;gap:4px;text-align:left}
.lang-panel button{display:flex;align-items:center;gap:13px;width:100%;padding:13px 12px;border:0;border-radius:12px;background:transparent;color:#3d1e07;font:700 15px var(--b,Arial,sans-serif);cursor:pointer;text-align:left;text-transform:none;letter-spacing:0}
.lang-panel button.selected,.lang-panel button:hover{background:#eee5d5;color:#3d1e07}
.lang-trigger:focus-visible,.lang-panel button:focus-visible{outline:2px solid #e5a519;outline-offset:2px}
@media(max-width:1100px){.sur-lang{align-self:flex-start}.lang-panel{position:static;margin-top:8px}.sur-lang:has(.lang-panel){flex-direction:column}.lang-trigger{align-self:flex-start}}
</style>
