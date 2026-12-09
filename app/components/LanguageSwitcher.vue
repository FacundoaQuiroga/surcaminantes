<script setup lang="ts">
const lang = useState<'es'|'en'>('site-language', () => 'es')
const change = (event: Event) => {
  const value = (event.target as HTMLSelectElement).value === 'en' ? 'en' : 'es'
  lang.value = value
  try { localStorage.setItem('sur-language', value) } catch {}
  document.documentElement.lang = value === 'es' ? 'es-CL' : 'en'
  window.dispatchEvent(new CustomEvent('sur-language-change', { detail: value }))
}
onMounted(() => {
  try { lang.value = localStorage.getItem('sur-language') === 'en' ? 'en' : 'es' } catch {}
  document.documentElement.lang = lang.value === 'es' ? 'es-CL' : 'en'
  window.dispatchEvent(new CustomEvent('sur-language-change', { detail: lang.value }))
})
</script>
<template>
  <label class="sur-lang" translate="no">
    <span aria-hidden="true">{{ lang === 'es' ? '🇨🇱' : '🇬🇧' }}</span>
    <select :value="lang" aria-label="Idioma / Language" @change="change">
      <option value="es">ES</option>
      <option value="en">EN</option>
    </select>
  </label>
</template>
<style scoped>
.sur-lang{display:inline-flex;align-items:center;gap:6px;border:1px solid currentColor;border-radius:999px;padding:7px 10px;flex:none;font-size:13px;color:inherit;line-height:1.2;letter-spacing:0}
.sur-lang select{background:transparent;border:0;color:inherit;font:700 12px inherit;cursor:pointer;padding:3px;min-width:44px}
.sur-lang option{color:#3d1e07;background:#fffaf1}
.sur-lang:focus-within{outline:2px solid #e5a519;outline-offset:3px}
</style>
