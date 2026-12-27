export function useBookingDraft() {
  const config = useRuntimeConfig()

  const enabled =
    import.meta.dev &&
    config.public.bookingCompanySlug === 'empresa-demo'

  const maxAge = 30 * 60 * 1000
  const prefix = 'sc-booking-demo:'

  function readDraft<T>(key: string): T | null {
    if (!enabled || !import.meta.client) return null

    try {
      const raw = sessionStorage.getItem(prefix + key)

      if (!raw) return null

      const stored = JSON.parse(raw)

      if (
        !stored.updatedAt ||
        Date.now() - stored.updatedAt > maxAge
      ) {
        clearDraft(key)
        return null
      }

      return stored.data as T

    } catch {
      return null
    }
  }

  function saveDraft<T>(key: string, data: T) {
    if (!enabled || !import.meta.client) return

    try {
      sessionStorage.setItem(
        prefix + key,
        JSON.stringify({
          updatedAt: Date.now(),
          data
        })
      )
    } catch {
      // El formulario continúa funcionando sin almacenamiento.
    }
  }

  function clearDraft(key: string) {
    if (!enabled || !import.meta.client) return

    try {
      sessionStorage.removeItem(prefix + key)
    } catch {}
  }

  return {
    readDraft,
    saveDraft,
    clearDraft
  }
}
