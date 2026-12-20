// GET /api/admin/dashboard            -> JSON du tableau de bord du portail (cache 24 h, en mémoire)
// GET /api/admin/dashboard?refresh=1  -> force le recalcul
//
// Le portail est identifié par runtimeConfig.public.appApiOrgCode.
// Accès : version simple, un jeton est exigé (401 sinon). Le contrôle « admin du portail » (403)
// est à brancher par l'équipe Projects (voir TODO ci-dessous).
import { buildDashboard } from '~/server/utils/dashboard/buildDashboard'
import type { DashboardData } from '~/server/utils/dashboard/types'

const inflight = new Map<string, Promise<DashboardData>>()

export default defineEventHandler(async (event) => {
  const cfg = useRuntimeConfig(event)
  const pub = cfg.public as Record<string, any>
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
  const refresh = getQuery(event).refresh === '1'
  const cached = await storage.getItem<{ at: number; data: DashboardData }>(key)
  if (!refresh && cached && Date.now() - cached.at < ttlMs) return cached.data

  if (!inflight.has(key)) {
    const portalHost = d.portalHost || getRequestHost(event, { xForwardedHost: true })
    // Mixpanel est optionnel : sans identifiants, seules les données de l'API Projects sont calculées.
    const mpProjectId = String(cfg.dashboardMixpanelProjectId ?? '').trim()
    const mpUser = String(cfg.dashboardMixpanelServiceUser ?? '').trim()
    const mpSecret = String(cfg.dashboardMixpanelServiceSecret ?? '').trim()
    const mixpanel =
      mpProjectId && mpUser && mpSecret
        ? {
            host: String(cfg.dashboardMixpanelHost || 'https://eu.mixpanel.com'),
            projectId: mpProjectId,
            serviceUser: mpUser,
            serviceSecret: mpSecret,
          }
        : undefined
    inflight.set(
      key,
      buildDashboard({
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
      })
        .then(async (data) => {
          await storage.setItem(key, { at: Date.now(), data })
          return data
        })
        .finally(() => inflight.delete(key))
    )
  }
  try {
    return await inflight.get(key)!
  } catch (e) {
    // Si une API est indisponible, on préfère montrer les derniers chiffres connus plutôt qu'une erreur
    if (cached) {
      console.warn(
        '[dashboard] recalcul impossible, données précédentes renvoyées :',
        (e as Error).message
      )
      return cached.data
    }
    throw e
  }
})
