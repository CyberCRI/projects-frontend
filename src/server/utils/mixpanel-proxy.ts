import { joinURL } from 'ufo'

// Same-origin proxy for Mixpanel, so ad blockers don't drop analytics traffic.
// See src/server/routes/_e/[...].ts and MIXPANEL.md.

export const MIXPANEL_PROXY_PREFIX = '/_e'

// Mixpanel ingestion endpoints used by mixpanel-browser. Anything else is refused,
// so the route can't be used as an open proxy.
export const MIXPANEL_ALLOWED_ENDPOINTS = new Set([
  'track',
  'engage',
  'groups',
  'decide',
  'flags',
  'record',
])

export const MIXPANEL_ALLOWED_METHODS = new Set(['GET', 'POST', 'OPTIONS'])

// Mixpanel batches are small; session replay (which needs more) isn't used.
export const MIXPANEL_MAX_BODY_BYTES = 1_000_000

// Only these client headers are forwarded. In particular cookie and authorization
// (jwt_access_token is set on path "/") must never reach Mixpanel.
const FORWARDED_HEADERS = ['content-type', 'user-agent', 'accept-language']

/**
 * Builds the upstream Mixpanel URL from the request path (prefix + endpoint + query),
 * or returns null if the endpoint is not allowed.
 * @param requestPath path with query, e.g. "/_e/track/?ip=1&_=123"
 * @param upstream Mixpanel API host, e.g. "https://api-eu.mixpanel.com"
 */
export function mixpanelProxyTarget(requestPath: string, upstream: string): string | null {
  if (!upstream) return null
  const [pathname, ...rest] = requestPath.split('?')
  if (!pathname.startsWith(MIXPANEL_PROXY_PREFIX + '/')) return null
  const subPath = pathname.slice(MIXPANEL_PROXY_PREFIX.length)
  const segments = subPath.split('/').filter(Boolean)
  if (segments.length === 0 || segments.some((s) => s === '..' || s === '.')) return null
  if (!MIXPANEL_ALLOWED_ENDPOINTS.has(segments[0])) return null
  const query = rest.length ? '?' + rest.join('?') : ''
  return joinURL(upstream, subPath) + query
}

/**
 * Picks the client headers to forward and sets X-Forwarded-For, so that
 * Mixpanel geolocates the user and not the server.
 * @param requestHeaders incoming request headers (lowercase names)
 * @param clientIp client IP address, if known
 */
export function mixpanelProxyHeaders(
  requestHeaders: Record<string, string | undefined>,
  clientIp?: string
): Record<string, string> {
  const headers: Record<string, string> = {}
  for (const name of FORWARDED_HEADERS) {
    const value = requestHeaders[name]
    if (value) headers[name] = value
  }
  if (clientIp) headers['x-forwarded-for'] = clientIp
  return headers
}
