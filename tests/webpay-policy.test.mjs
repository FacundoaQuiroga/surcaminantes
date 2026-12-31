import test from 'node:test'
import assert from 'node:assert/strict'

import {
  webpayCheckoutAllowed,
  webpayEnvironment,
  webpayGatewayUrl
} from '../app/utils/webpayPolicy.ts'

test('production checkout is disabled by default', () => {
  for (const value of [undefined, null, false, 'false', '', '1']) {
    assert.equal(
      webpayCheckoutAllowed(false, value, 'sur-caminantes'),
      false
    )
  }
})

test('production checkout requires explicit activation', () => {
  assert.equal(
    webpayCheckoutAllowed(false, 'true', 'sur-caminantes'),
    true
  )
})

test('Webpay cannot be enabled for the demo company', () => {
  assert.equal(
    webpayCheckoutAllowed(true, true, 'empresa-demo'),
    false
  )

  assert.equal(
    webpayCheckoutAllowed(false, true, 'empresa-demo'),
    false
  )
})

test('development preserves integration checkout', () => {
  assert.equal(
    webpayCheckoutAllowed(true, false, 'sur-caminantes'),
    true
  )
})

test('each environment selects its own gateway', () => {
  assert.equal(webpayEnvironment(true), 'integration')
  assert.equal(webpayEnvironment(false), 'production')

  assert.equal(
    webpayGatewayUrl('integration'),
    'https://webpay3gint.transbank.cl/webpayserver/initTransaction'
  )

  assert.equal(
    webpayGatewayUrl('production'),
    'https://webpay3g.transbank.cl/webpayserver/initTransaction'
  )
})
