import test from 'node:test'
import assert from 'node:assert/strict'
import { canStartWebpayPayment } from '../app/utils/webpayRecovery.ts'

test('allows a new payment when explicitly permitted by the backend', () => {
  assert.equal(canStartWebpayPayment({
    status: 'pending'
  }, true), true)
})

test('blocks an existing payment attempt', () => {
  assert.equal(canStartWebpayPayment({
    status: 'pending',
    attempt_in_progress: true
  }, true), false)
})

test('allows a verified terminal failure retry', () => {
  assert.equal(canStartWebpayPayment({
    status: 'failed',
    retry_available: true
  }, true), true)
})

test('never retries without backend authorization', () => {
  assert.equal(canStartWebpayPayment({
    status: 'failed',
    retry_available: true
  }, false), false)
})

test('blocks an unverified failed payment', () => {
  assert.equal(canStartWebpayPayment({
    status: 'failed'
  }, true), false)
})

test('blocks retry when an attempt remains open', () => {
  assert.equal(canStartWebpayPayment({
    status: 'failed',
    retry_available: true,
    attempt_in_progress: true
  }, true), false)
})

for (const status of [
  'authorized',
  'review',
  'refunded',
  'cancelled',
  'expired'
]) {
  test('blocks payment status: ' + status, () => {
    assert.equal(canStartWebpayPayment({
      status,
      retry_available: true
    }, true), false)
  })
}

test('blocks missing payment information', () => {
  assert.equal(canStartWebpayPayment(undefined, true), false)
  assert.equal(canStartWebpayPayment(null, true), false)
})
