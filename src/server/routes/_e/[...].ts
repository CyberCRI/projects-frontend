import {
  MIXPANEL_ALLOWED_METHODS,
  MIXPANEL_MAX_BODY_BYTES,
  mixpanelProxyHeaders,
  mixpanelProxyTarget,
} from '~/server/utils/mixpanel-proxy'

// Same-origin Mixpanel proxy: the client sends to /_e/<endpoint> (api_host),
// this forwards to Mixpanel. Neutral path name on purpose (ad blockers).
export default defineEventHandler(async (event) => {
  const runtimeConfig = useRuntimeConfig()

  if (!MIXPANEL_ALLOWED_METHODS.has(event.method)) {
    throw createError({ statusCode: 405, statusMessage: 'Method Not Allowed' })
  }

  // upstream: NUXT_PUBLIC_APP_MIXPANEL_API_URL (Mixpanel API host, or a proxy in front of it)
  const target = mixpanelProxyTarget(event.path, runtimeConfig.public.appMixpanelApiUrl)
  if (!target) {
    throw createError({ statusCode: 404, statusMessage: 'Not Found' })
  }

  if (event.method === 'OPTIONS') {
    // same-origin: no CORS needed, just answer preflights from odd clients
    setResponseStatus(event, 204)
    return null
  }

  const contentLength = Number(getRequestHeader(event, 'content-length') || 0)
  if (contentLength > MIXPANEL_MAX_BODY_BYTES) {
    throw createError({ statusCode: 413, statusMessage: 'Payload Too Large' })
  }

  let body: Uint8Array<ArrayBuffer> | undefined
  if (event.method === 'POST') {
    const raw = await readRawBody(event, false)
    if (raw && raw.length > MIXPANEL_MAX_BODY_BYTES) {
      throw createError({ statusCode: 413, statusMessage: 'Payload Too Large' })
    }
    // copy into a plain Uint8Array: Buffer isn't accepted as fetch BodyInit by the types
    body = raw ? new Uint8Array(raw) : undefined
  }

  const headers = mixpanelProxyHeaders(
    getRequestHeaders(event),
    getRequestIP(event, { xForwardedFor: true })
  )

  // sendProxy (not proxyRequest) so that only our headers are sent: proxyRequest
  // forwards every client header, including the auth cookie.
  return sendProxy(event, target, {
    fetchOptions: {
      method: event.method,
      headers,
      body,
    },
    onResponse(event) {
      // Mixpanel doesn't need to set cookies on our domain
      event.node.res.removeHeader('set-cookie')
    },
  })
})
