import { mixpanelProxyHeaders, mixpanelProxyTarget } from '~/server/utils/mixpanel-proxy'
import { describe, it, expect } from 'vitest'

const UPSTREAM = 'https://api-eu.mixpanel.com'

describe('mixpanelProxyTarget', () => {
  it('forwards allowed endpoints with their query string', () => {
    expect(mixpanelProxyTarget('/_e/track/?ip=1&_=123', UPSTREAM)).toBe(
      'https://api-eu.mixpanel.com/track/?ip=1&_=123'
    )
    expect(mixpanelProxyTarget('/_e/engage/', UPSTREAM)).toBe('https://api-eu.mixpanel.com/engage/')
    expect(mixpanelProxyTarget('/_e/decide', UPSTREAM)).toBe('https://api-eu.mixpanel.com/decide')
  })

  it('refuses unknown endpoints and other paths', () => {
    expect(mixpanelProxyTarget('/_e/', UPSTREAM)).toBeNull()
    expect(mixpanelProxyTarget('/_e/foo', UPSTREAM)).toBeNull()
    expect(mixpanelProxyTarget('/_e/track/../../admin', UPSTREAM)).toBeNull()
    expect(mixpanelProxyTarget('/_etrack', UPSTREAM)).toBeNull()
    expect(mixpanelProxyTarget('/v1/track', UPSTREAM)).toBeNull()
  })

  it('refuses everything when no upstream is configured', () => {
    expect(mixpanelProxyTarget('/_e/track/', '')).toBeNull()
  })
})

describe('mixpanelProxyHeaders', () => {
  it('drops cookie and authorization, keeps safe headers, sets x-forwarded-for', () => {
    const headers = mixpanelProxyHeaders(
      {
        cookie: 'jwt_access_token=secret',
        authorization: 'Bearer secret',
        'content-type': 'application/x-www-form-urlencoded',
        'user-agent': 'Mozilla/5.0',
        'x-forwarded-for': '6.6.6.6',
      },
      '1.2.3.4'
    )
    expect(headers).toEqual({
      'content-type': 'application/x-www-form-urlencoded',
      'user-agent': 'Mozilla/5.0',
      'x-forwarded-for': '1.2.3.4',
    })
  })
})
