interface WebpayPaymentState {
  status: string
  retry_available?: boolean
  attempt_in_progress?: boolean
}

export function canStartWebpayPayment(
  payment: WebpayPaymentState | null | undefined,
  canPayOnline: boolean | undefined
): boolean {
  if (
    !payment ||
    canPayOnline !== true ||
    payment.attempt_in_progress === true
  ) {
    return false
  }

  if (payment.status === 'pending') {
    return true
  }

  return payment.status === 'failed' &&
    payment.retry_available === true
}
