export type WebpayEnvironment = 'integration' | 'production'

export function webpayEnvironment(
  development: boolean
): WebpayEnvironment {
  return development ? 'integration' : 'production'
}

export function webpayCheckoutAllowed(
  development: boolean,
  enabled: unknown,
  company: unknown
): boolean {
  return company === 'sur-caminantes' &&
    (development || enabled === true || enabled === 'true')
}

export function webpayGatewayUrl(
  environment: WebpayEnvironment
): string {
  if (environment === 'integration') {
    return 'https://webpay3gint.transbank.cl/webpayserver/initTransaction'
  }

  if (environment === 'production') {
    return 'https://webpay3g.transbank.cl/webpayserver/initTransaction'
  }

  throw new Error('Invalid Webpay environment')
}

export function validWebpayRedirect(
  data: any,
  environment: WebpayEnvironment
): boolean {
  return data?.url === webpayGatewayUrl(environment) &&
    data.method === 'POST' &&
    typeof data.fields?.token_ws === 'string' &&
    /^[a-zA-Z0-9_-]{1,128}$/.test(data.fields.token_ws)
}
