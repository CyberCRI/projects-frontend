import {
  createDashboardDebug,
  describeError,
  startHeartbeat,
} from '~/server/utils/dashboard/debugLog'
import { buildDashboard, type BuildOptions } from '~/server/utils/dashboard/buildDashboard'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createFetch } from 'ofetch'

const UID = '11111111-2222-3333-4444-555555555555'
const EXCLUDED_UID = '99999999-2222-3333-4444-555555555555'
const SECRETS = [
  'user-token',
  'mp-secret',
  Buffer.from('mp-user:mp-secret').toString('base64'),
  'jane@example.org',
  'Jane',
  UID,
  EXCLUDED_UID,
]

let log: ReturnType<typeof vi.spyOn>
const output = () => log.mock.calls.map((c) => c.join(' ')).join('\n')

beforeEach(() => {
  log = vi.spyOn(console, 'log').mockImplementation(() => {})
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('debugLog', () => {
  it('is absent when disabled', () => {
    expect(createDashboardDebug('', 'run')).toBeUndefined()
    expect(createDashboardDebug(false, 'run')).toBeUndefined()
  })

  it('never throws on unserializable data', () => {
    const loop: Record<string, unknown> = {}
    loop.self = loop
    expect(() => createDashboardDebug('true', 'run')!('x', loop)).not.toThrow()
  })

  it('redacts errors and keeps the network cause', () => {
    const e = Object.assign(
      new Error(`[GET] "https://mp.test/q?where=${UID}": 429 Bearer abc.def jane@example.org`, {
        cause: Object.assign(new Error('socket hang up'), { code: 'ECONNRESET' }),
      }),
      { statusCode: 429, data: { error: `bad ${UID}` } }
    )
    const d = describeError(e)
    expect(d.status).toBe(429)
    expect(d.causes).toEqual(['Error ECONNRESET socket hang up'])
    const text = JSON.stringify(d)
    for (const s of [UID, 'mp.test', 'abc.def', 'jane@example.org']) expect(text).not.toContain(s)
  })

  it('handles non-error values', () => {
    expect(describeError(undefined).message).toBe('undefined')
    expect(describeError('boom').message).toBe('boom')
  })

  it('beats until stopped', () => {
    vi.useFakeTimers()
    const debug = vi.fn()
    const stop = startHeartbeat(debug, () => ({ progress: 1 }))
    vi.advanceTimersByTime(10_000)
    expect(debug).toHaveBeenCalledTimes(2)
    expect(debug.mock.calls[0][1]).toMatchObject({ progress: 1, lagMs: 0 })
    stop()
    vi.advanceTimersByTime(20_000)
    expect(debug).toHaveBeenCalledTimes(2)
  })
})

describe('buildDashboard debug', () => {
  const base = 'https://api.test'
  // statuts imposés, par fragment d'URL
  let failures: Record<string, number>
  let hits: string[]

  const body = (url: string): unknown => {
    if (url.includes('/segmentation'))
      return { data: { values: { [UID]: { '2026-01-01': 3 }, x: { '2026-01-01': 1 } } } }
    if (url.includes('people-groups-hierarchy'))
      return { id: 1, slug: 'r', name: 'r', children: [] }
    if (url.includes('/organization/')) return { id: 1, code: 'ORG', title: 'Org' }
    if (url.includes('/user/admin-list'))
      return {
        next: null,
        results: [UID, EXCLUDED_UID].map((id, i) => ({
          keycloak_id: id,
          email: i ? 'x@example.org' : 'jane@example.org',
          given_name: 'Jane',
          last_login: '2026-01-02',
        })),
      }
    if (url.includes('/group/') || url.includes('/comment/')) return { next: null, results: [] }
    return {
      next: null,
      results: [{ id: 'p1', slug: 'p1', title: 'Projet', created_at: '2026-01-01' }],
    }
  }

  beforeEach(() => {
    failures = {}
    hits = []
    // Vrai client ofetch (crochets et nouvelles tentatives compris) sur un réseau simulé
    const client = createFetch({
      Headers,
      fetch: (async (input: unknown) => {
        const url = String(input)
        hits.push(url)
        const status = Object.entries(failures).find(([k]) => url.includes(k))?.[1] ?? 200
        return new Response(
          JSON.stringify(status === 200 ? body(url) : { error: `refused for ${UID}` }),
          { status, headers: { 'content-type': 'application/json', 'retry-after': '60' } }
        )
      }) as typeof fetch,
    })
    vi.stubGlobal('$fetch', (url: string, o: any) => client(url, { ...o, retryDelay: 1 }))
  })

  const options = (debug: boolean, mixpanel = true): BuildOptions => ({
    orgCode: 'ORG',
    portalHost: 'portal.test',
    projectsApiUrl: base,
    projectsAuthorization: 'Bearer user-token',
    excludedEmails: ['x@example.org'],
    openingDate: '2026-01-01',
    debug: createDashboardDebug(debug, 'run'),
    ...(mixpanel && {
      mixpanel: {
        host: base,
        projectId: '1',
        serviceUser: 'mp-user',
        serviceSecret: 'mp-secret',
      },
    }),
  })
  const expectNoSecret = () => {
    for (const s of SECRETS) expect(output()).not.toContain(s)
  }

  it('returns the same data with and without debug, and is silent without', async () => {
    const off = await buildDashboard(options(false))
    expect(log).not.toHaveBeenCalled()
    const on = await buildDashboard(options(true))
    const strip = (d: typeof on) => ({ ...d, meta: { ...d.meta, generatedAt: '' } })
    expect(strip(on)).toEqual(strip(off))
    for (const s of ['organization', 'directory', 'projects', 'mixpanel', 'compute'])
      expect(output()).toContain(`step ${s} done`)
    expect(output()).toContain('"label":"readers (excl)"')
    expectNoSecret()
  }, 40_000)

  // hors date et avertissements, propres à chaque calcul
  const figures = ({ meta, ...rest }: Awaited<ReturnType<typeof buildDashboard>>) => ({
    ...rest,
    meta: { ...meta, generatedAt: '', sources: undefined, warnings: [] },
  })
  it.each([
    ['first', '/segmentation', 1],
    ['later', 'event=add_goal', 0],
  ])(
    'falls back to the projects figures when the %s query is refused',
    async (_, part, calls) => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
      const without = await buildDashboard(options(false, false))
      hits.length = 0
      failures[part] = 403
      const data = await buildDashboard(options(true))
      expect(figures(data)).toEqual(figures(without))
      expect(data.meta.sources).toEqual({ mixpanel: false, mixpanelError: true })
      expect(data.meta.warnings[0]).toContain('Mixpanel indisponible')
      expect(warn).toHaveBeenCalledTimes(1)
      expect(warn.mock.calls[0][0]).toContain('HTTP 403')
      // aucune requête après celle refusée
      const queries = hits.filter((u) => u.includes('/segmentation'))
      if (calls) expect(queries).toHaveLength(calls)
      expect(queries.at(-1)).toContain(part)
      // l'API Projects n'est pas relue
      expect(hits.filter((u) => u.includes('/comment/'))).toHaveLength(1)
      expectNoSecret()
    },
    20_000
  )

  it('logs every mixpanel attempt, including retried ones', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    failures['/segmentation'] = 429
    await buildDashboard(options(true))
    const attempts = output()
      .split('\n')
      .filter((l) => l.includes('mixpanel attempt rejected') && l.includes('"page views"'))
    expect(attempts).toHaveLength(3)
    expect(attempts[0]).toContain('"status":429')
    expect(attempts[0]).toContain('"retryAfter":"60"')
    expect(output()).toContain('mixpanel query failed')
    expectNoSecret()
  })

  it('names the projects api call that failed', async () => {
    failures['/comment/'] = 401
    await expect(buildDashboard(options(true, false))).rejects.toThrow()
    expect(output()).toContain('"path":"/v1/project/p1/comment/","status":401')
    expect(output()).toContain('projectComments failed {"project":"p1"')
    expect(hits.some((u) => u.includes('/segmentation'))).toBe(false)
    expectNoSecret()
  })
})
