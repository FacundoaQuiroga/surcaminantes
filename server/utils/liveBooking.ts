import { createHash, createHmac, randomBytes } from 'node:crypto'
import { mkdir, readdir, readFile, writeFile, rename, unlink, access } from 'node:fs/promises'
import { constants } from 'node:fs'
import { join } from 'node:path'
import type { H3Event } from 'h3'

const cookieName = 'sc_booking_session'
const hex = /^[a-f0-9]{64}$/
const root = '/var/lib/sc-booking/sessions'
const maxAge = 180 * 24 * 60 * 60
const validId = (value: unknown): value is number =>
  typeof value === 'number' && Number.isSafeInteger(value) && value > 0

export function liveContext(event: H3Event, creating = false) {
  setResponseHeader(event, 'Cache-Control', 'private, no-store')
  const config = useRuntimeConfig(event)
  const origin = getRequestHeader(event, 'origin')
  const slug = config.public.bookingCompanySlug
  if (slug !== 'sur-caminantes' || (creating && String(config.public.bookingEnabled) !== 'true')) {
    throw createError({ statusCode: 404 })
  }
  let base: URL
  try { base = new URL(config.public.bookingApiBase) }
  catch { throw createError({ statusCode: 503 }) }
  if (base.username || base.password || base.search || base.hash || base.pathname !== '/') {
    throw createError({ statusCode: 503 })
  }
  // Development can only connect to the local Mac Docker API; production only to the official HTTPS engine.
  if (import.meta.dev) {
    if (!['http://localhost:3000', 'http://127.0.0.1:3000'].includes(origin || '')) {
      throw createError({ statusCode: 403 })
    }
    if (base.protocol !== 'http:' || !['localhost', '127.0.0.1', 'host.docker.internal'].includes(base.hostname) || base.port !== '8082') {
      throw createError({ statusCode: 503 })
    }
    base.hostname = 'host.docker.internal'
  } else {
    if (origin !== 'https://surcaminantes.cl') throw createError({ statusCode: 403 })
    if (base.origin !== 'https://booking.australsistemas.cl') throw createError({ statusCode: 503 })
  }
  return { slug, base: base.origin, origin: origin! }
}

export async function bookingBody(event: H3Event) {
  if (!getRequestHeader(event, 'content-type')?.toLowerCase().startsWith('application/json')) {
    throw createError({ statusCode: 415 })
  }
  if (Number(getRequestHeader(event, 'content-length') || 0) > 65536) throw createError({ statusCode: 413 })
  const raw = await readRawBody(event)
  if (!raw || Buffer.byteLength(raw) > 65536) throw createError({ statusCode: 413 })
  try {
    const result = JSON.parse(raw)
    if (!result || typeof result !== 'object' || Array.isArray(result)) throw new Error()
    return result
  } catch { throw createError({ statusCode: 400 }) }
}
export function getBookingSession(event: H3Event) {
  const value = getCookie(event, cookieName)
  return value && hex.test(value) ? value : undefined
}
export function fingerprint(session: string) {
  return createHash('sha256').update(session).digest('hex')
}
export function makeSession(event: H3Event) {
  const session = randomBytes(32).toString('hex')
  setCookie(event, cookieName, session, {
    httpOnly: true, sameSite: 'strict', secure: !import.meta.dev,
    path: '/api/booking', maxAge
  })
  return session
}
function directory(session: string, slug: string) {
  if (!hex.test(session) || slug !== 'sur-caminantes') throw new Error('Invalid session')
  return join(root, slug, fingerprint(session))
}
export async function prepareStorage(session: string, slug: string) {
  const path = directory(session, slug)
  await mkdir(path, { recursive: true, mode: 0o700 })
  await access(path, constants.W_OK | constants.R_OK)
}
export function idempotencyKey(session: string, departure: number, intent: unknown) {
  if (!validId(departure) || (intent != null && (typeof intent !== 'string' || !hex.test(intent)))) {
    throw createError({ statusCode: 422 })
  }
  return createHmac('sha256', Buffer.from(session, 'hex'))
    .update(intent ? `sur-caminantes:intent:${intent}` : `sur-caminantes:departure:${departure}`)
    .digest('hex')
}
export async function saveBooking(session: string, slug: string, experience: number, id: number, token: string) {
  if (!validId(experience) || !validId(id) || typeof token !== 'string' || !hex.test(token)) throw new Error('Invalid booking')
  await prepareStorage(session, slug)
  const path = join(directory(session, slug), `${experience}-${id}.json`)
  const temp = path + '.' + randomBytes(8).toString('hex')
  try {
    await writeFile(temp, JSON.stringify({ id, token, savedAt: Date.now() }), { flag: 'wx', mode: 0o600 })
    await rename(temp, path)
  } finally { await unlink(temp).catch(() => {}) }
}
export async function readBookings(session: string, slug: string, experience: number) {
  if (!validId(experience)) throw createError({ statusCode: 422 })
  const path = directory(session, slug)
  const files = await readdir(path).catch((error: NodeJS.ErrnoException) => {
    if (error.code === 'ENOENT') return []
    throw error
  })
  const records: { id: number; token: string; savedAt: number }[] = []
  for (const file of files) {
    if (!new RegExp(`^${experience}-[1-9]\\d*\\.json$`).test(file)) continue
    const filename = join(path, file)
    const record = JSON.parse(await readFile(filename, 'utf8'))
    if (!validId(record.id) || file !== `${experience}-${record.id}.json` || !hex.test(record.token) || !Number.isFinite(record.savedAt)) {
      throw new Error('Invalid session record')
    }
    if (Date.now() - record.savedAt > maxAge * 1000) {
      await unlink(filename).catch(() => {})
      continue
    }
    records.push(record)
  }
  return records.sort((a, b) => b.id - a.id)
}
export async function engineRequest(context: ReturnType<typeof liveContext>, path: string, init: RequestInit = {}) {
  let response: Response
  try {
    response = await fetch(`${context.base}/api/public/${context.slug}${path}`, {
      ...init, cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(25000),
      headers: { Accept: 'application/json', Origin: context.origin, ...init.headers }
    })
  } catch { throw createError({ statusCode: 502 }) }
  if (!response.ok) {
    throw createError({ statusCode: [403, 404, 409, 422, 429].includes(response.status) ? response.status : 502 })
  }
  try { return (await response.json()).data }
  catch { throw createError({ statusCode: 502 }) }
}
