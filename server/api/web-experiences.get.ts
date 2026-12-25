type CatalogItem = Record<string, unknown>
type Catalog = { enabled: boolean, experiences: CatalogItem[] }
let cached: { key: string, until: number, value: Catalog } | undefined
let pending: { key: string, promise: Promise<Catalog> } | undefined

export default defineEventHandler(async (event) => {
  setResponseHeader(event, 'Cache-Control', 'no-store')
  const config = useRuntimeConfig(event)
  if (String(config.public.webContentEnabled) !== 'true') {
    return { enabled: false, experiences: [] }
  }
  if (config.public.bookingCompanySlug !== 'sur-caminantes') throw createError({ statusCode: 503 })
  let base: URL
  try { base = new URL(String(config.public.bookingApiBase)) }
  catch { throw createError({ statusCode: 503 }) }
  if (base.username || base.password || base.search || base.hash || base.pathname !== '/') throw createError({ statusCode: 503 })
  let assetBase = base.origin
  if (import.meta.dev) {
    if (base.protocol !== 'http:' || !['localhost', '127.0.0.1', 'host.docker.internal'].includes(base.hostname) || base.port !== '8082') throw createError({ statusCode: 503 })
    base.hostname = 'host.docker.internal'
    assetBase = 'http://localhost:8082'
  } else if (base.origin !== 'https://booking.australsistemas.cl') {
    throw createError({ statusCode: 503 })
  }
  const key = base.origin
  if (cached?.key === key && cached.until > Date.now()) return cached.value
  if (pending?.key === key) return pending.promise
  const promise = (async (): Promise<Catalog> => {
    const prefix = '/api/public/sur-caminantes/web-experiences'
    const response = await fetch(base.origin + prefix, {
      headers: { Accept: 'application/json' }, redirect: 'error', signal: AbortSignal.timeout(6000),
    }).catch(() => { throw createError({ statusCode: 503, statusMessage: 'Catalog temporarily unavailable' }) })
    if (!response.ok) throw createError({ statusCode: 503, statusMessage: 'Catalog temporarily unavailable' })
    const body = await response.json()
    if (!Array.isArray(body.experiences)) throw createError({ statusCode: 503 })
    const asset = (ref: unknown): string => {
      if (typeof ref !== 'string') throw createError({ statusCode: 503 })
      if (/^media:[a-f0-9-]{36}$/i.test(ref)) return assetBase + prefix + '/media/' + ref.slice(6)
      if (/^\/assets\/images\/[a-z0-9%_/.\-]+$/i.test(ref) && !decodeURIComponent(ref).includes('..')) return ref
      throw createError({ statusCode: 503 })
    }
    const experiences = body.experiences.map((item: CatalogItem) => ({
      ...item, id: item.slug, priceFrom: null,
      cardPhoto: asset(item.cardPhoto),
      cardTabletPhoto: asset(item.cardTabletPhoto || item.cardPhoto),
      cardMobilePhoto: asset(item.cardMobilePhoto || item.cardPhoto), cover: asset(item.cover),
      coverMobile: asset(item.coverMobile), coverTablet: asset(item.coverTablet),
      photos: Array.isArray(item.photos) ? item.photos.map(asset) : [],
    }))
    const value = { enabled: true, experiences }
    cached = { key, value, until: Date.now() + 10000 }
    return value
  })()
  pending = { key, promise }
  try { return await promise }
  finally { if (pending?.promise === promise) pending = undefined }
})
