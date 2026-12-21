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
import { buildDashboard, type DashboardProgress } from '~/server/utils/dashboard/buildDashboard'
import type { DashboardData } from '~/server/utils/dashboard/types'

interface InflightBuild {
  promise: Promise<DashboardData>
  last?: DashboardProgress // dernier avancement connu, renvoyé aux clients arrivés en cours de route
  listeners: Set<(p: DashboardProgress) => void>
}
const inflight = new Map<string, InflightBuild>()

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

  // Lance le calcul, ou rejoint celui déjà en cours pour ce portail
  const startOrJoin = (): InflightBuild => {
    const existing = inflight.get(key)
    if (existing) return existing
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
    const build: InflightBuild = { promise: null as any, listeners: new Set() }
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
    })
      .then(async (data) => {
        await storage.setItem(key, { at: Date.now(), data })
        return data
      })
      .finally(() => inflight.delete(key))
    inflight.set(key, build)
    return build
  }

  // Si une API est indisponible, on préfère montrer les derniers chiffres connus plutôt qu'une erreur
  const staleFallback = (e: unknown) => {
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
  const send = (name: string, payload: unknown) =>
    stream.push({ event: name, data: JSON.stringify(payload) }).catch(() => {})

  // La connexion fermée par le client n'interrompt pas le calcul : il alimente quand même le cache.
  let listener: ((p: DashboardProgress) => void) | undefined
  let build: InflightBuild | undefined
  stream.onClosed(() => {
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
    } finally {
      if (build && listener) build.listeners.delete(listener)
      await stream.close()
    }
  })()

  return stream.send()
})
