import test from 'node:test'
import assert from 'node:assert/strict'
import { startWebpayCheckout } from '../app/utils/webpayCheckout.ts'

const integrationUrl = 'https://webpay3gint.transbank.cl/webpayserver/initTransaction'
const valid = { url: integrationUrl, method: 'POST', fields: { token_ws: 'EXAMPLE_test-token' } }

function fixture(data = valid, status = 200) {
  const calls = []
  const input = {}
  const form = {
    append: child => assert.equal(child, input),
    submit: () => calls.push('submit'),
    remove: () => calls.push('remove')
  }
  const page = {
    createElement(tag) { return tag === 'form' ? form : input },
    body: { append: item => { assert.equal(item, form); calls.push('append') } }
  }
  const request = async (url, init) => {
    calls.push('request')
    assert.equal(url, '/api/booking/webpay')
    assert.equal(init.method, 'POST')
    assert.equal(init.credentials, 'same-origin')
    assert.deepEqual(JSON.parse(init.body), { action: 'start', experienceId: 5, reservationId: 12 })
    return new Response(JSON.stringify({ data }), { status })
  }
  return { calls, input, form, request, page }
}

test('sends exactly the selected booking to the integration endpoint via native POST', async () => {
  const f = fixture()
  await startWebpayCheckout(5, 12, f)
  assert.deepEqual(f.calls, ['request', 'append', 'submit'])
  assert.equal(f.form.action, integrationUrl)
  assert.equal(f.form.method, 'POST')
  assert.equal(f.form.hidden, true)
  assert.deepEqual(f.input, { type: 'hidden', name: 'token_ws', value: valid.fields.token_ws })
})

for (const [name, data, status] of [
  ['production URL', { ...valid, url: integrationUrl.replace('3gint', '3g') }, 200],
  ['foreign URL', { ...valid, url: 'https://example.test/' }, 200],
  ['GET', { ...valid, method: 'GET' }, 200],
  ['invalid token', { ...valid, fields: { token_ws: 'bad token' } }, 200],
  ['failed gateway response', valid, 503],
]) {
  test('does not navigate on ' + name, async () => {
    const f = fixture(data, status)
    await assert.rejects(startWebpayCheckout(5, 12, f))
    assert.deepEqual(f.calls, ['request'])
  })
}

test('does not navigate after closing checkout', async () => {
  const f = fixture()
  await assert.rejects(startWebpayCheckout(5, 12, { ...f, shouldNavigate: () => false }))
  assert.deepEqual(f.calls, ['request'])
})

test('rejects invalid booking before requesting the gateway', async () => {
  const f = fixture()
  await assert.rejects(startWebpayCheckout(5, 0, f))
  assert.deepEqual(f.calls, [])
})


test('production checkout accepts only the production gateway', async () => {
  const productionUrl =
    'https://webpay3g.transbank.cl/webpayserver/initTransaction'

  const f = fixture({
    ...valid,
    url: productionUrl
  })

  await startWebpayCheckout(5, 12, {
    ...f,
    environment: 'production'
  })

  assert.equal(f.form.action, productionUrl)
  assert.deepEqual(f.calls, ['request', 'append', 'submit'])
})

test('production checkout rejects the integration gateway', async () => {
  const f = fixture()

  await assert.rejects(
    startWebpayCheckout(5, 12, {
      ...f,
      environment: 'production'
    })
  )

  assert.deepEqual(f.calls, ['request'])
})

test('production checkout rejects a foreign origin', async () => {
  const f = fixture({
    ...valid,
    url: 'https://example.test/payment'
  })

  await assert.rejects(
    startWebpayCheckout(5, 12, {
      ...f,
      environment: 'production'
    })
  )

  assert.deepEqual(f.calls, ['request'])
})
