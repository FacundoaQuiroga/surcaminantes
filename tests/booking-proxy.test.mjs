// Run with Node 22+: node --experimental-strip-types --test tests/booking-proxy.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, mkdir, readFile, writeFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

test('live proxy is gated, idempotent, session scoped, and does not expose tokens', async () => {
  const root = await mkdtemp(join(tmpdir(), 'sc-proxy-test-'))

  // Include the shared Webpay policy in the isolated proxy fixture.
  const webpayFixtureFs = await import('node:fs/promises')
  const webpayFixturePath = await import('node:path')
  const webpayFixtureDir = webpayFixturePath.join(
    root, 'app', 'utils'
  )
  await webpayFixtureFs.mkdir(webpayFixtureDir, { recursive: true })
  await webpayFixtureFs.copyFile(
    new URL('../app/utils/webpayPolicy.ts', import.meta.url),
    webpayFixturePath.join(webpayFixtureDir, 'webpayPolicy.ts')
  )

  const originals = new Map()
  const set = (name, value) => { originals.set(name, globalThis[name]); globalThis[name] = value }
  try {
    await mkdir(join(root, 'server/utils'), { recursive: true })
    await mkdir(join(root, 'server/api/booking'), { recursive: true })
    for (const file of ['server/utils/liveBooking.ts','server/api/booking/reservation.post.ts','server/api/booking/status.post.ts']) {
      let source = await readFile(new URL('../' + file, import.meta.url), 'utf8')
      source = source.replace("const root = '/var/lib/sc-booking/sessions'", 'const root = ' + JSON.stringify(join(root, 'sessions')))
        .replace("from '../../utils/liveBooking'", "from '../../utils/liveBooking.ts'")
      await writeFile(join(root, file), source)
    }
    const config = { public: { bookingCompanySlug: 'sur-caminantes', bookingEnabled: 'false', bookingApiBase: 'https://booking.australsistemas.cl' } }
    set('useRuntimeConfig', () => config)
    set('defineEventHandler', fn => fn)
    set('getRequestHeader', (e, k) => e.headers[k])
    set('setResponseHeader', (e, k, v) => { e.responseHeaders[k] = v })
    set('getCookie', e => e.cookie)
    set('setCookie', (e, k, v, options) => { e.cookie = v; e.options = options })
    set('readRawBody', async e => JSON.stringify(e.body))
    set('createError', ({ statusCode }) => Object.assign(new Error(String(statusCode)), { statusCode }))
    const reservation = { id: 31, experience: { id: 5, name: 'Demo' }, departure: { id: 7, departure_at: '2027-01-01T12:00:00Z' }, status: 'pending', currency: 'CLP', guests: 1, total_amount: 50000, amount_due_now: 25000, balance_due: 25000, amount_paid: 0 }
    const token = 'a'.repeat(64)
    const keys = []
    let canTransfer = true
    set('fetch', async (url, init) => {
      assert.equal(new URL(url).origin, 'https://booking.australsistemas.cl')
      if (init.method === 'POST') {
        keys.push(init.headers['Idempotency-Key'])
        return Response.json({ data: { reservation, access_token: token } })
      }
      assert.equal(init.headers.Authorization, 'Bearer ' + token)
      return Response.json({ data: { reservation, payment: { method: 'bank_transfer', status: 'pending' }, can_transfer: canTransfer, bank_transfer: { account_holder: 'Ficticio', holder_document: 'Demo', bank_name: 'Banco demo', account_type: 'Demo', account_number: 'NO TRANSFERIR', receipt_email: 'demo@example.test' } } })
    })
    const create = (await import(pathToFileURL(join(root, 'server/api/booking/reservation.post.ts')))).default
    const status = (await import(pathToFileURL(join(root, 'server/api/booking/status.post.ts')))).default
    const event = (body, cookie, origin = 'https://surcaminantes.cl') => ({ headers: { origin, 'content-type': 'application/json' }, body, cookie, responseHeaders: {} })
    await assert.rejects(create(event({ action: 'prepare' })), { statusCode: 404 })
    config.public.bookingEnabled = 'true'
    await assert.rejects(create(event({ action: 'prepare' }, undefined, 'https://other.example')), { statusCode: 403 })
    config.public.bookingApiBase = 'https://other.example'
    await assert.rejects(create(event({ action: 'prepare' })), { statusCode: 503 })
    config.public.bookingApiBase = 'https://booking.australsistemas.cl'
    const prepared = event({ action: 'prepare' })
    const { fingerprint } = await create(prepared)
    assert.equal(prepared.options.httpOnly, true)
    assert.equal(prepared.options.secure, true)
    assert.equal(prepared.options.sameSite, 'strict')
    const submit = { action: 'submit', expected: fingerprint, payload: { tour_departure_id: 7 } }
    await assert.rejects(create(event({ ...submit, expected: 'wrong' }, prepared.cookie)), { statusCode: 409 })
    const first = await create(event(submit, prepared.cookie))
    await create(event(submit, prepared.cookie))
    assert.equal(keys.length, 2)
    assert.equal(keys[0], keys[1])
    assert.equal(JSON.stringify(first).includes(token), false)
    const foreign = event({ action: 'prepare' })
    await create(foreign)
    assert.equal((await status(event({ experienceId: 5 }, foreign.cookie))).data, null)
    const own = await status(event({ experienceId: 5 }, prepared.cookie))
    assert.equal(own.data.can_transfer, true)
    assert.equal(own.data.bank_transfer.account_number, 'NO TRANSFERIR')
    assert.equal(JSON.stringify(own).includes(token), false)
    assert.equal((await status(event({ experienceId: 6 }, prepared.cookie))).data, null)
    await assert.rejects(status(event({ experienceId: 5, reservationId: 999 }, prepared.cookie)), { statusCode: 404 })
    canTransfer = false
    config.public.bookingEnabled = 'false'
    const paused = await status(event({ experienceId: 5 }, prepared.cookie))
    assert.equal(paused.data.bank_transfer, null)
    await assert.rejects(create(event(submit, prepared.cookie)), { statusCode: 404 })
  } finally {
    for (const [name, value] of originals) {
      if (value === undefined) delete globalThis[name]
      else globalThis[name] = value
    }
    await rm(root, { recursive: true, force: true })
  }
})
