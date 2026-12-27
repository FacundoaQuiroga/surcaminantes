// The token is sent only to Transbank's integration form, never stored locally.
export async function startWebpayCheckout(
  experienceId: number,
  reservationId: number,
  options: { request?: typeof fetch, page?: Document, shouldNavigate?: () => boolean } = {}
): Promise<void> {
  if (![experienceId, reservationId].every(id => Number.isSafeInteger(id) && id > 0)) {
    throw new Error('Invalid booking identifiers')
  }

  const request = options.request ?? fetch
  const page = options.page ?? document
  const response = await request('/api/booking/webpay', {
    method: 'POST',
    credentials: 'same-origin',
    cache: 'no-store',
    signal: AbortSignal.timeout(30000),
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'start', experienceId, reservationId })
  })
  if (!response.ok) throw new Error('Webpay unavailable')

  const { data } = await response.json()
  if (data?.url !== 'https://webpay3gint.transbank.cl/webpayserver/initTransaction' ||
      data.method !== 'POST' || typeof data.fields?.token_ws !== 'string' ||
      !/^[a-zA-Z0-9_-]{1,128}$/.test(data.fields.token_ws)) {
    throw new Error('Invalid payment redirect')
  }

  if (options.shouldNavigate && !options.shouldNavigate()) throw new Error('Checkout closed')

  const form = page.createElement('form')
  form.hidden = true
  form.action = data.url
  form.method = 'POST'
  const input = page.createElement('input')
  input.type = 'hidden'
  input.name = 'token_ws'
  input.value = data.fields.token_ws
  form.append(input)
  page.body.append(form)

  try {
    form.submit()
  } catch (error) {
    form.remove()
    throw error
  }
  // Keep the hidden form connected until navigation completes, as required
  // by the browser's native POST navigation.

}
