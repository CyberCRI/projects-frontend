// Client de l'API de requête Mixpanel (endpoint Segmentation), avec compte de service.
// Doc : https://docs.mixpanel.com/reference/segmentation-query
// Limite Mixpanel : 60 requêtes / heure / projet, partagée par tous les portails.
// D'où : une file d'attente unique par processus et le cache 24 h côté route.

import { describeBody, describeError, describeMemory, type DashboardDebug } from './debugLog'

export interface MixpanelOptions {
  host: string // 'https://eu.mixpanel.com' pour un projet en résidence EU
  projectId: string
  serviceUser: string
  serviceSecret: string
}

export interface SegmentationParams {
  event: string
  from: string // YYYY-MM-DD
  to: string // YYYY-MM-DD
  unit?: 'month' | 'day'
  interval?: number // nombre de jours par tranche (remplace unit quand type = 'unique')
  type?: 'general' | 'unique'
  on?: string // expression de segmentation, ex. 'properties["$user_id"]'
  where?: string // expression de filtre
  limit?: number
}

// segment -> { 'YYYY-MM-DD': valeur }
export type SegValues = Record<string, Record<string, number>>

/** Mixpanel ne répond pas ou refuse la requête, nouvelles tentatives comprises. */
export class MixpanelUnavailableError extends Error {
  statusCode?: number
  constructor(cause: unknown) {
    const status = (cause as any)?.statusCode ?? (cause as any)?.status
    // Sans reprendre le message d'origine : l'URL qu'il contient porte les filtres
    super(`Mixpanel indisponible (${status ? `HTTP ${status}` : 'erreur réseau'})`, { cause })
    this.name = 'MixpanelUnavailableError'
    this.statusCode = status
  }
}

let queue: Promise<unknown> = Promise.resolve()
const MIN_GAP_MS = 400 // < 3 requêtes / seconde

export function createMixpanelClient(opts: MixpanelOptions, debug?: DashboardDebug) {
  const auth =
    'Basic ' + Buffer.from(`${opts.serviceUser}:${opts.serviceSecret}`).toString('base64')

  async function call(p: SegmentationParams, label: string): Promise<SegValues> {
    const query: Record<string, string> = {
      project_id: opts.projectId,
      event: p.event,
      from_date: p.from,
      to_date: p.to,
      type: p.type ?? 'general',
      limit: String(p.limit ?? 10000),
    }
    if (p.interval) query.interval = String(p.interval)
    else query.unit = p.unit ?? 'month'
    if (p.on) query.on = p.on
    if (p.where) query.where = p.where
    const res = await $fetch<{ data: { values: SegValues } }>(
      `${opts.host}/api/query/segmentation`,
      {
        query,
        headers: { Authorization: auth, Accept: 'application/json' },
        retry: 2,
        retryDelay: 2000,
        retryStatusCodes: [429, 500, 502, 503, 504],
        // Appelés à chaque tentative : les nouvelles tentatives masquent sinon les 429 et 5xx
        onRequestError: ({ error }) =>
          debug?.('mixpanel attempt failed', { label, ...describeError(error) }),
        onResponseError: ({ response }) =>
          debug?.('mixpanel attempt rejected', {
            label,
            status: response.status,
            retryAfter: response.headers.get('retry-after'),
            body: describeBody(response._data),
          }),
      }
    )
    return res.data?.values ?? {}
  }

  // Premier échec de ce client (donc de ce calcul) : les requêtes encore en file sont abandonnées,
  // inutile d'insister auprès d'un service qui refuse de répondre.
  let failure: MixpanelUnavailableError | null = null

  // Sérialise tous les appels du processus (tous portails confondus).
  // `label` n'est utilisé que par le journal de diagnostic.
  function segmentation(p: SegmentationParams, label = p.event): Promise<SegValues> {
    const queuedAt = Date.now()
    let called = false
    const run = queue.then(async () => {
      if (failure) {
        debug?.('mixpanel query skipped', { label })
        throw failure
      }
      called = true
      const startedAt = Date.now()
      debug?.('mixpanel query start', { label, queuedMs: startedAt - queuedAt })
      try {
        const values = await call(p, label)
        debug?.('mixpanel query done', {
          label,
          ms: Date.now() - startedAt,
          segments: Object.keys(values).length,
          memory: describeMemory(),
        })
        return values
      } catch (e) {
        debug?.('mixpanel query failed', {
          label,
          ms: Date.now() - startedAt,
          ...describeError(e),
        })
        failure = new MixpanelUnavailableError(e)
        throw failure
      }
    })
    queue = run
      .catch(() => undefined)
      .then(() => (called ? new Promise((r) => setTimeout(r, MIN_GAP_MS)) : undefined))
    return run
  }

  return { segmentation }
}

// ---- Construction des expressions de filtre (grammaire documentée : == , !=, and, or, not, defined, in) ----
const q = (s: string) => JSON.stringify(s)

/** Événements du portail : le domaine apparaît dans l'URL de la page. */
export const whereHost = (host: string) => `${q(host)} in properties["$current_url"]`
/** Événements d'un membre connecté. */
export const whereConnected = `defined(properties["$user_id"])`
/** Exclut une liste d'identifiants (keycloak_id). */
export const whereNotUsers = (ids: string[]) =>
  ids.length ? ids.map((id) => `properties["$user_id"] != ${q(id)}`).join(' and ') : ''
export const and = (...parts: string[]) =>
  parts
    .filter(Boolean)
    .map((x) => `(${x})`)
    .join(' and ')
