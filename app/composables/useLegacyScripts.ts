/**
 * Cliente únicamente: ejecuta scripts originales una vez cuando Vue ya montó el DOM.
 * Conserva las animaciones de la V26: GSAP, capas de la portada y territorio sticky.
 * Esta capa de compatibilidad se podrá migrar gradualmente a composables Vue.
 */
import { onMounted } from 'vue'

const cache = new Map<string, Promise<void>>()
function loadScript(src: string): Promise<void> {
  if (!import.meta.client) return Promise.resolve()
  if (cache.has(src)) return cache.get(src)!
  const task = new Promise<void>((resolve, reject) => {
    const script = document.createElement('script')
    script.src = src
    script.async = false
    script.onload = () => resolve()
    script.onerror = () => reject(new Error(`No se pudo cargar ${src}`))
    document.body.appendChild(script)
  })
  cache.set(src, task)
  return task
}
export function useLegacyScripts(files: string[]) {
  onMounted(async () => {
    // En las rutas actuales los enlaces son <a> normales y no regeneran el DOM
    // de la misma página; así se evita inicializar GSAP dos veces.
    for (const src of [...files, '/assets/js/i18n-home.js', '/assets/js/i18n-arrival.js', '/assets/js/i18n-weather.js', '/assets/js/i18n-activities.js', '/assets/js/i18n-runtime.js']) {
      try { await loadScript(src) }
      catch (error) { console.warn('[Sur Caminantes]', error) }
    }
  })
}
