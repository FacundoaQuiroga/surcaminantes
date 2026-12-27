export interface BookingExperience {
  id: number
  name: string
  description: string | null
  deposit_percentage: number
  currency: string
  price_from: string | null
  webpay_available?: boolean
}

export interface BookingDeparture {
  id: number
  experience_id: number
  departure_at: string
  price_per_person: string
  currency: string
  deposit_percentage: number
  available_seats: number
  is_bookable: boolean
}

interface BookingPage<T> {
  data: T[]
  current_page: number
  last_page: number
  total: number
}

export function useBookingApi() {
  const config = useRuntimeConfig()

  async function request<T>(path: string): Promise<T> {
    const base = config.public.bookingApiBase.replace(/\/+$/, '')
    const slug = config.public.bookingCompanySlug

    if (!base || !slug) {
      throw new Error('Booking Engine no está configurado.')
    }

    const response = await fetch(
      `${base}/api/public/${encodeURIComponent(slug)}${path}`,
      {
        credentials: 'omit',
        cache: 'no-store',
        redirect: 'error',
        signal: AbortSignal.timeout(15000),
        headers: { Accept: 'application/json' },
      }
    )

    if (!response.ok) {
      throw Object.assign(new Error(`HTTP ${response.status}`), { status: response.status })
    }

    return await response.json() as T
  }

  function listExperiences(page = 1) {
    return request<BookingPage<BookingExperience>>(
      `/experiences?page=${page}`
    )
  }

  async function getExperience(id: number) {
    try {
      const result = await request<{ data: BookingExperience }>(
        `/experiences/${id}`
      )
      return result.data
    } catch (error) {
      if (error instanceof Error && 'status' in error && error.status === 404) return null
      throw error
    }
  }

  function listDepartures(id: number, page = 1) {
    return request<BookingPage<BookingDeparture>>(
      `/experiences/${id}/departures?page=${page}`
    )
  }

  async function allPages<T>(
    load: (page: number) => Promise<BookingPage<T>>
  ) {
    const first = await load(1)
    const items = [...first.data]

    if (!Number.isSafeInteger(first.last_page) || first.last_page < 1 || first.last_page > 50) {
      throw new Error("No se pudo cargar el catálogo completo.")
    }
    for (let page = 2; page <= first.last_page; page++) {
      items.push(...(await load(page)).data)
    }

    return items
  }

  return {
    listExperiences,
    getExperience,
    listDepartures,
    allExperiences: () => allPages(listExperiences),
    allDepartures: (id: number) =>
      allPages(page => listDepartures(id, page)),
  }
}
