// Journal de diagnostic du tableau de bord, activé par runtimeConfig.public.appMixpanelDebug
// (NUXT_PUBLIC_APP_MIXPANEL_DEBUG). Ne jamais y passer de jeton, d'e-mail, de nom ni d'identifiant
// de compte : les filtres Mixpanel (« where ») et les URL complètes en contiennent.

export type DashboardDebug = (message: string, meta?: Record<string, unknown>) => void

/**
 * Renvoie undefined si le journal est désactivé : avec `debug?.(…)`, les arguments ne sont alors
 * même pas évalués.
 */
export function createDashboardDebug(enabled: unknown, runId: string): DashboardDebug | undefined {
  if (!enabled) return undefined
  const startedAt = Date.now()
  return (message, meta) => {
    // Un problème de journalisation ne doit jamais interrompre le calcul
    try {
      const line = `${new Date().toISOString()} [DASHBOARD DEBUG] ${runId} +${Date.now() - startedAt}ms ${message}`
      console.log(meta ? `${line} ${JSON.stringify(meta)}` : line)
    } catch {
      // ignoré
    }
  }
}

const MAX_TEXT = 500
const MAX_STACK = 2000

/** Retire URL, jetons, e-mails et identifiants de compte (UUID) d'un texte. */
const redact = (s: string) =>
  s
    .replace(/https?:\/\/[^\s"'<>]+/gi, '<url>')
    .replace(/\b(Bearer|Basic)\s+[\w.~+/=-]+/gi, '$1 <redacted>')
    .replace(/\beyJ[\w-]+(\.[\w-]+)*/g, '<jwt>')
    .replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/gi, '<email>')
    .replace(/[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}/gi, '<uuid>')

/** Corps d'une réponse en erreur, expurgé et tronqué. */
export function describeBody(body: unknown): string | undefined {
  if (body === undefined || body === null) return undefined
  try {
    const text = typeof body === 'string' ? body : JSON.stringify(body)
    return redact(text).slice(0, MAX_TEXT)
  } catch {
    return '<illisible>'
  }
}

export function describeError(e: unknown): Record<string, unknown> {
  const err = (e ?? {}) as any
  // fetch masque la cause réseau (ECONNRESET, délai dépassé…) dans une chaîne de « cause »
  const causes: string[] = []
  for (let c = err.cause, i = 0; c && i < 5; c = c.cause, i++)
    causes.push(
      redact(`${c.name ?? 'Error'} ${c.code ?? ''} ${c.message ?? ''}`).slice(0, MAX_TEXT)
    )
  return {
    name: err.name,
    message: redact(String(err.message ?? e)).slice(0, MAX_TEXT),
    status: err.statusCode ?? err.status,
    code: err.code,
    causes: causes.length ? causes : undefined,
    body: describeBody(err.data),
    stack: typeof err.stack === 'string' ? redact(err.stack).slice(0, MAX_STACK) : undefined,
  }
}

const mib = (n: number) => Math.round(n / 1024 / 1024)

/** Mémoire du processus en Mio ; `limit` est la limite du conteneur (cgroup), si elle existe. */
export function describeMemory(): Record<string, number | null> {
  const m = process.memoryUsage()
  const limit = process.constrainedMemory?.() ?? 0
  return {
    rss: mib(m.rss),
    heapUsed: mib(m.heapUsed),
    heapTotal: mib(m.heapTotal),
    external: mib(m.external),
    // Sans limite, Node renvoie 0 ou une valeur démesurée
    limit: limit > 0 && limit < 2 ** 50 ? mib(limit) : null,
  }
}

const HEARTBEAT_MS = 5000

/**
 * Trace régulièrement l'état du processus : s'il est tué (OOM, sonde de vie), aucune erreur n'est
 * journalisée et la dernière trace est le seul indice. Renvoie la fonction d'arrêt.
 */
export function startHeartbeat(
  debug: DashboardDebug | undefined,
  state: () => Record<string, unknown>
): () => void {
  if (!debug) return () => {}
  let expected = Date.now() + HEARTBEAT_MS
  const timer = setInterval(() => {
    const now = Date.now()
    // Retard du minuteur = durée pendant laquelle la boucle d'événements était bloquée
    const lagMs = Math.max(0, now - expected)
    expected = now + HEARTBEAT_MS
    debug('heartbeat', { ...state(), lagMs, memory: describeMemory() })
  }, HEARTBEAT_MS)
  timer.unref?.()
  return () => clearInterval(timer)
}
