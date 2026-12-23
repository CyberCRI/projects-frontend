// GET /api/admin/dashboard            -> JSON du tableau de bord du portail (cache 24 h, en mémoire)
// GET /api/admin/dashboard?refresh=1  -> force le recalcul
//
// Flux SSE (en-tête « Accept: text/event-stream » ou ?stream=1) : le calcul peut prendre plus
// d'une minute, le client reçoit alors des événements au fil de l'eau :
//   event: progress  data: { step, done, total, percent }   (voir DashboardProgress)
//   event: result    data: { data: DashboardData, stale?: true }
//   event: error     data: { statusCode, message }
//
// Le portail est identifié par runtimeConfig.public.appApiOrgCode.
// Accès : version simple, un jeton est exigé (401 sinon). Le contrôle « admin du portail » (403)
// est à brancher par l'équipe Projects (voir TODO ci-dessous).
import {
  createDashboardDebug,
  describeError,
  describeMemory,
  startHeartbeat,
} from '~/server/utils/dashboard/debugLog'
import { buildDashboard, type DashboardProgress } from '~/server/utils/dashboard/buildDashboard'
import type { DashboardData } from '~/server/utils/dashboard/types'
import jwtDebugInfo from '~/server/utils/token-safe-log'

interface InflightBuild {
  runId: string // identifiant de la requête à l'origine du calcul (journal de diagnostic)
  promise: Promise<DashboardData>
  last?: DashboardProgress // dernier avancement connu, renvoyé aux clients arrivés en cours de route
  listeners: Set<(p: DashboardProgress) => void>
}
const inflight = new Map<string, InflightBuild>()

const tokenExpiry = (authorization: string) =>
  (jwtDebugInfo(authorization.replace(/^Bearer\s+/i, '')) as { expiresAt?: string }).expiresAt ??
  'unknown'

export default defineEventHandler(async (event) => {
  const cfg = useRuntimeConfig(event)
  const pub = cfg.public as Record<string, any>
  if (!pub.appDashboardEnabled)
    throw createError({ statusCode: 404, statusMessage: 'Dashboard not enabled' })
  const d = (cfg.dashboard ?? {}) as Record<string, any>
  const orgCode: string = pub.appApiOrgCode
  const apiUrl: string = String(pub.appApiUrl).replace(/\/$/, '')
  if (!orgCode || !apiUrl)
    throw createError({ statusCode: 500, statusMessage: 'appApiOrgCode / appApiUrl manquants' })

  // --- Contrôle d'accès : version simple ---
  // TODO (équipe Projects) : brancher ici le middleware admin du portail.
  const userAuth = getRequestHeader(event, 'authorization')
  if (!userAuth) throw createError({ statusCode: 401, statusMessage: 'Authentification requise' })

  // Journal de diagnostic, désactivé par défaut (NUXT_PUBLIC_APP_MIXPANEL_DEBUG)
  const runId = Math.random().toString(36).slice(2, 8)
  const debug = createDashboardDebug(pub.appMixpanelDebug, runId)

  // --- Cache en mémoire (POINT D'ÉVOLUTION : remplacer par un stockage en base) ---
  const storage = useStorage('dashboard') // driver mémoire par défaut de Nitro
  const key = `org:${orgCode}`
  const ttlMs = Number(d.cacheTtlHours ?? 24) * 3600_000
  const query = getQuery(event)
  const refresh = query.refresh === '1'
  const wantsStream =
    query.stream === '1' || (getRequestHeader(event, 'accept') ?? '').includes('text/event-stream')
  const cached = await storage.getItem<{ at: number; data: DashboardData }>(key)
  const fresh = !refresh && cached && Date.now() - cached.at < ttlMs ? cached.data : null

  debug?.('request', {
    mode: wantsStream ? 'sse' : 'json',
    refresh,
    cache: fresh ? 'fresh' : cached ? 'not used' : 'empty',
    cacheAgeMin: cached ? Math.round((Date.now() - cached.at) / 60_000) : null,
    pid: process.pid,
    uptimeS: Math.round(process.uptime()),
  })

  // Lance le calcul, ou rejoint celui déjà en cours pour ce portail
  const startOrJoin = (): InflightBuild => {
    const existing = inflight.get(key)
    if (existing) {
      debug?.('build joined', { buildRunId: existing.runId, last: existing.last })
      return existing
    }
    const portalHost = getRequestHost(event, { xForwardedHost: true })
    // Mixpanel est optionnel : sans identifiants, seules les données de l'API Projects sont calculées.
    const mpProjectId = String(cfg.appDashboardMixpanelProjectId ?? '').trim()
    const mpUser = String(cfg.appDashboardMixpanelServiceUser ?? '').trim()
    const mpSecret = String(cfg.appDashboardMixpanelServiceSecret ?? '').trim()
    const mixpanel =
      mpProjectId && mpUser && mpSecret
        ? {
            host: String(cfg.appDashboardMixpanelHost || 'https://eu.mixpanel.com'),
            projectId: mpProjectId,
            serviceUser: mpUser,
            serviceSecret: mpSecret,
          }
        : undefined
    const build: InflightBuild = { runId, promise: null as any, listeners: new Set() }
    debug?.('build start', {
      orgCode,
      portalHost,
      mixpanel: !!mixpanel,
      tokenExpiresAt: tokenExpiry(userAuth),
      memory: describeMemory(),
    })
    const buildStartedAt = Date.now()
    const stopHeartbeat = startHeartbeat(debug, () => ({
      progress: build.last,
      listeners: build.listeners.size,
    }))
    build.promise = buildDashboard({
      orgCode,
      portalHost,
      projectsApiUrl: apiUrl,
      projectsAuthorization: userAuth, // compte de service à terme
      mixpanel,
      excludedEmails: String(d.excludedEmails ?? '') // TODO: ???
        .split(',')
        .map((s: string) => s.trim())
        .filter(Boolean),
      openingDate: d.openingDate || undefined, // TODO: ???
      testProjectPattern: d.testProjectPattern || undefined, // TODO: ???
      onProgress: (p) => {
        build.last = p
        for (const fn of build.listeners) fn(p)
      },
      debug,
    })
      .then(async (data) => {
        debug?.('build computed', { ms: Date.now() - buildStartedAt })
        await storage.setItem(key, { at: Date.now(), data })
        debug?.('build cached', { ms: Date.now() - buildStartedAt, memory: describeMemory() })
        return data
      })
      .catch((e) => {
        debug?.('build failed', {
          ms: Date.now() - buildStartedAt,
          last: build.last,
          ...describeError(e),
          memory: describeMemory(),
        })
        throw e
      })
      .finally(() => {
        stopHeartbeat()
        inflight.delete(key)
      })
    inflight.set(key, build)
    return build
  }

  // Si une API est indisponible, on préfère montrer les derniers chiffres connus plutôt qu'une erreur
  const staleFallback = (e: unknown) => {
    debug?.('stale fallback', { available: !!cached })
    if (!cached) return null
    console.warn(
      '[dashboard] recalcul impossible, données précédentes renvoyées :',
      (e as Error).message
    )
    return cached.data
  }

  // --- Réponse JSON classique ---
  if (!wantsStream) {
    if (fresh) return fresh
    try {
      return await startOrJoin().promise
    } catch (e) {
      const stale = staleFallback(e)
      if (stale) return stale
      throw e
    }
  }

  // --- Flux SSE ---
  const stream = createEventStream(event)
  let completed = false // résultat ou erreur transmis : la fermeture qui suit est normale
  const send = (name: string, payload: unknown) => {
    const data = JSON.stringify(payload)
    if (name !== 'progress') debug?.(`sse send ${name}`, { chars: data.length })
    return stream
      .push({ event: name, data })
      .catch((e) => debug?.(`sse push ${name} failed`, describeError(e)))
  }

  // La connexion fermée par le client n'interrompt pas le calcul : il alimente quand même le cache.
  let listener: ((p: DashboardProgress) => void) | undefined
  let build: InflightBuild | undefined
  stream.onClosed(() => {
    debug?.('sse closed', { completed, last: build?.last })
    if (build && listener) build.listeners.delete(listener)
  })

  ;(async () => {
    try {
      if (fresh) {
        await send('result', { data: fresh })
        return
      }
      build = startOrJoin()
      listener = (p) => void send('progress', p)
      build.listeners.add(listener)
      if (build.last) await send('progress', build.last)
      try {
        await send('result', { data: await build.promise })
      } catch (e) {
        const stale = staleFallback(e)
        if (stale) await send('result', { data: stale, stale: true })
        else {
          const err = e as any
          await send('error', {
            statusCode: err?.statusCode ?? err?.status ?? 500,
            message: err?.statusMessage ?? err?.message ?? 'Erreur inconnue',
          })
        }
      }
    } catch (e) {
      debug?.('sse handler failed', describeError(e))
      throw e
    } finally {
      completed = true
      if (build && listener) build.listeners.delete(listener)
      await stream.close()
    }
  })()

  return stream.send()
})
