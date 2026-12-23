// Calcule le JSON du tableau de bord d'un portail à partir de l'API Projects et de Mixpanel.
import {
  createMixpanelClient,
  MixpanelUnavailableError,
  whereHost,
  whereConnected,
  whereNotUsers,
  and,
  type MixpanelOptions,
  type SegmentationParams,
  type SegValues,
} from './mixpanelApi'
import {
  createProjectsClient,
  mapLimit,
  type ApiComment,
  type ApiGroupNode,
  type ApiProject,
} from './projectsApi'
import { describeError, describeMemory, type DashboardDebug } from './debugLog'
import type { DashboardData, NamedViews, Pair } from './types'

export interface BuildOptions {
  orgCode: string
  portalHost: string // ex. 'apprentis-auteuil.projets.app'
  projectsApiUrl: string // ex. 'https://api.projects.lp-i.org'
  projectsAuthorization: string // 'Bearer …' (compte de service ou admin courant)
  mixpanel?: MixpanelOptions // absent : pas d'appel à Mixpanel, seuls les chiffres de l'API sont calculés
  excludedEmails: string[] // comptes d'animation (bouton inclure / exclure)
  openingDate?: string // 'YYYY-MM-DD' ; sinon déduite du premier mois avec des pages vues
  searchFrom?: string // borne basse de recherche de l'ouverture (défaut 2023-01-01)
  testProjectPattern?: string // fiches de test exclues (regex sur le titre, défaut '^\\s*test')
  onProgress?: (p: DashboardProgress) => void // avancement du calcul (flux SSE)
  debug?: DashboardDebug // journal de diagnostic (absent : désactivé)
}

export type DashboardStep = 'organization' | 'directory' | 'projects' | 'mixpanel' | 'compute'
export interface DashboardProgress {
  step: DashboardStep
  done: number
  total: number
  percent: number // avancement global, 0–100
}

// Part de chaque étape dans l'avancement global : [début, fin] en %
const STEP_RANGE: Record<DashboardStep, [number, number]> = {
  organization: [0, 5],
  directory: [5, 15],
  projects: [15, 70],
  mixpanel: [70, 95],
  compute: [95, 100],
}

// Actions de contribution suivies dans Mixpanel, regroupées pour l'affichage.
const CONTRIB_EVENTS: Array<{ event: string; group: string; label: string }> = [
  { event: 'create_project', group: 'create', label: 'Création de fiche' },
  { event: 'create_project_tab_item', group: 'edit', label: 'Modification de fiche' },
  { event: 'update_project_tab_item', group: 'edit', label: 'Modification de fiche' },
  { event: 'add_goal', group: 'goals', label: 'Objectifs et impact' },
  { event: 'update_goal', group: 'goals', label: 'Objectifs et impact' },
  { event: 'add_impact_point', group: 'goals', label: 'Objectifs et impact' },
  { event: 'update_impact_point', group: 'goals', label: 'Objectifs et impact' },
  { event: 'add_blog_project', group: 'blog', label: 'Journal de bord' },
  { event: 'update_blog_project', group: 'blog', label: 'Journal de bord' },
  { event: 'comment_project', group: 'comment', label: 'Commentaire' },
]

const ym = (d: string) => d.slice(0, 7)
const today = () => new Date().toISOString().slice(0, 10)
const pair = (all: number, excl: number): Pair => ({ all, excl })

function monthsBetween(fromYm: string, toYm: string): string[] {
  const out: string[] = []
  let [y, m] = fromYm.split('-').map(Number)
  const [ty, tm] = toYm.split('-').map(Number)
  while (y < ty || (y === ty && m <= tm)) {
    out.push(`${y}-${String(m).padStart(2, '0')}`)
    m++
    if (m > 12) {
      m = 1
      y++
    }
  }
  return out
}

const JSON_OBJECT_RE = /^\s*\{/
/**
 * Lit la clé de segment de properties["page"] : objet JSON {name,url} ou, à défaut, une URL.
 * Les clés qui ne ressemblent pas à un objet ne sont pas analysées (une URL n'est pas du JSON) ;
 * onError est appelé pour un objet illisible, sans journaliser chaque clé.
 */
function parsePage(key: string, onError?: () => void): { name: string; url: string } {
  if (JSON_OBJECT_RE.test(key)) {
    try {
      const p = JSON.parse(key)
      if (p && typeof p === 'object')
        return { name: String(p.name ?? ''), url: String(p.url ?? '') }
    } catch {
      onError?.()
    }
  }
  return { name: '', url: key }
}
const PROJECT_RE = /\/projects\/([^/?#]+)/
const GROUP_RE = /\/group\/([^/?#]+)/
const EDIT_URL_RE = /\/edit(\b|\/|\?|$)/i
const EDIT_NAME_RE = /edit/i
const slugFrom = (url: string, re: RegExp) => url.match(re)?.[1]
// Au plus un événement d'avancement par intervalle au sein d'une même étape (flux SSE)
const PROGRESS_MIN_GAP_MS = 200
// Journal de diagnostic : une trace toutes les N fiches
const DEBUG_PROJECTS_EVERY = 50

type MixpanelClient = ReturnType<typeof createMixpanelClient>
type BuildContext = ReturnType<typeof createContext>
type ProjectsData = Awaited<ReturnType<typeof loadProjectsData>>

/**
 * Calcule le tableau de bord. Si Mixpanel est indisponible, renvoie un résultat partiel
 * (meta.sources.mixpanelError) : seuls les chiffres de l'API Projects sont remplis.
 */
export async function buildDashboard(o: BuildOptions): Promise<DashboardData> {
  const ctx = createContext(o)
  const api = await loadProjectsData(o, ctx)
  const client = o.mixpanel ? createMixpanelClient(o.mixpanel, o.debug) : null
  try {
    return await computeDashboard(o, ctx, api, client)
  } catch (e) {
    if (!(e instanceof MixpanelUnavailableError)) throw e
    console.warn(`[dashboard] ${e.message} : calcul sans les données de Mixpanel`)
    // Tout est recalculé : aucune mesure reçue avant l'échec ne doit rester dans le résultat
    return await computeDashboard(o, ctx, api, null, true)
  }
}

/** Avancement et journal de diagnostic, communs à toutes les étapes d'un calcul. */
function createContext(o: BuildOptions) {
  const debug = o.debug
  let stepAt = Date.now()
  const stepDone = (step: DashboardStep, meta: () => Record<string, unknown>) => {
    if (!debug) return
    debug(`step ${step} done`, { ms: Date.now() - stepAt, ...meta(), memory: describeMemory() })
    stepAt = Date.now()
  }
  // Nomme l'appel en cause : Promise.all ne remonte que la première erreur, sans son origine
  const traced = async <T>(call: string, p: Promise<T>, meta?: Record<string, unknown>) => {
    try {
      return await p
    } catch (e) {
      debug?.(`${call} failed`, { ...meta, ...describeError(e) })
      throw e
    }
  }
  // Un écouteur défaillant ne doit jamais interrompre le calcul
  // Limité dans le temps : sur un grand portail, un événement par fiche inonderait le flux SSE.
  let lastStep: DashboardStep | null = null
  let lastAt = 0
  const report = (step: DashboardStep, done: number, total: number) => {
    if (!o.onProgress) return
    const now = Date.now()
    if (step === lastStep && done < total && now - lastAt < PROGRESS_MIN_GAP_MS) return
    lastStep = step
    lastAt = now
    const [a, b] = STEP_RANGE[step]
    const percent = Math.round(a + (b - a) * (total > 0 ? Math.min(1, done / total) : 1))
    try {
      o.onProgress({ step, done, total, percent })
    } catch (err) {
      console.error('[dashboard] onProgress error', err)
    }
  }
  return { debug, stepDone, traced, report }
}

// ---------- 1. API Projects ----------
async function loadProjectsData(
  o: BuildOptions,
  { debug, stepDone, traced, report }: BuildContext
) {
  const warnings: string[] = []
  const P = createProjectsClient(
    {
      baseUrl: o.projectsApiUrl,
      authorization: o.projectsAuthorization,
    },
    debug
  )
  report('organization', 0, 1)
  const org = await traced('organization', P.organization(o.orgCode))
  stepDone('organization', () => ({}))
  report('directory', 0, 1)
  const [users, allProjects, hierarchy] = await Promise.all([
    traced('users', P.users(org.id)),
    traced('projects', P.projects(o.orgCode)),
    traced('groupHierarchy', P.groupHierarchy(o.orgCode)),
  ])
  const testRe = new RegExp(o.testProjectPattern ?? '^\\s*test', 'i')
  const projects = allProjects.filter((p) => !testRe.test(p.title ?? ''))
  if (projects.length < allProjects.length)
    warnings.push(`${allProjects.length - projects.length} fiche(s) de test exclue(s).`)

  const excludedEmails = new Set(
    o.excludedEmails.map((e) => e.trim().toLowerCase()).filter(Boolean)
  )
  const excludedUsers = users.filter((u) => excludedEmails.has(u.email))
  const excludedIds = excludedUsers.map((u) => u.keycloak_id)
  if (excludedUsers.length < excludedEmails.size)
    warnings.push(
      `${excludedEmails.size - excludedUsers.length} compte(s) à exclure introuvable(s) dans l'organisation.`
    )

  // Hiérarchie des groupes : id -> { slug, name, level1 }
  const groups = new Map<number, { slug: string; name: string; l1: string }>()
  const bySlug = new Map<string, number>()
  const walk = (n: ApiGroupNode, l1: string | null, depth: number) => {
    for (const c of n.children ?? []) {
      const lvl1 = depth === 0 ? c.name : (l1 as string)
      groups.set(c.id, { slug: c.slug, name: c.name, l1: lvl1 })
      bySlug.set(c.slug, c.id)
      walk(c, lvl1, depth + 1)
    }
  }
  walk(hierarchy, null, 0)
  stepDone('directory', () => ({
    users: users.length,
    projects: allProjects.length,
    keptProjects: projects.length,
    groups: groups.size,
    excludedAccounts: excludedIds.length,
  }))

  // Détail et groupes porteurs de chaque fiche (5 appels simultanés au plus)
  let projectsDone = 0
  report('projects', 0, projects.length)
  const details = await mapLimit(projects, 5, async (p: ApiProject) => {
    const r = await projectDetails(p)
    report('projects', ++projectsDone, projects.length)
    if (projectsDone % DEBUG_PROJECTS_EVERY === 0)
      debug?.('projects progress', {
        done: projectsDone,
        total: projects.length,
        memory: describeMemory(),
      })
    return r
  })
  // Groupes porteurs et commentaires (auteurs exacts, réponses comprises). La liste des
  // commentaires d'une fiche qui n'en a pas est une réponse vide : bien plus légère que le détail
  // complet de la fiche, qui n'était lu que pour savoir s'il y en avait.
  async function projectDetails(p: ApiProject) {
    const [g, c] = await Promise.all([
      traced('projectGroups', P.projectGroups(p.id), { project: p.id }),
      traced('projectComments', P.projectComments(p.id), { project: p.id }),
    ])
    // Seul le mois de chaque commentaire est utile
    const comments = c.map((x: ApiComment) => ({ author: x.author, m: ym(x.created_at) }))
    return { p, comments, groupIds: [...new Set(g)] }
  }
  stepDone('projects', () => ({
    projects: details.length,
    comments: details.reduce((n, d) => n + d.comments.length, 0),
  }))

  return { org, users, excludedUsers, excludedIds, groups, bySlug, details, warnings }
}

// ---------- 2. Mixpanel et agrégations ----------
/** `M` absent : Mixpanel non configuré ou, si `mixpanelError`, indisponible. */
async function computeDashboard(
  o: BuildOptions,
  { stepDone, report }: BuildContext,
  api: ProjectsData,
  M: MixpanelClient | null,
  mixpanelError = false
): Promise<DashboardData> {
  const { org, users, excludedUsers, excludedIds, groups, bySlug, details } = api
  const warnings = [...api.warnings]
  if (!M)
    warnings.unshift(
      mixpanelError
        ? "Mixpanel indisponible : seules les données de l'API Projects sont affichées."
        : "Mixpanel non configuré : seules les données de l'API Projects sont affichées."
    )
  // Sans Mixpanel, chaque requête renvoie un résultat vide : la suite tourne sans appel réseau.
  const segmentation = (p: SegmentationParams, label?: string): Promise<SegValues> =>
    M ? M.segmentation(p, label) : Promise.resolve({})
  const excludedIdSet = new Set(excludedIds)
  const hasExcl = excludedIds.length > 0
  const isExcl = (id: string) => excludedIdSet.has(id)
  const fiche = new Map(details.map((d) => [d.p.slug, d]))

  const from = o.openingDate ?? o.searchFrom ?? '2023-01-01'
  const to = today()
  const host = whereHost(o.portalHost)
  const W = {
    all: host,
    conn: and(host, whereConnected),
    connExcl: and(host, whereConnected, whereNotUsers(excludedIds)),
    content: `"/projects/" in properties["$current_url"] or "/group/" in properties["$current_url"]`,
    edit: `"/projects/" in properties["$current_url"] and "edit" in properties["$current_url"]`,
  }
  // Avancement Mixpanel : 2 requêtes « lecteurs » + 6 requêtes générales + 1 par action de contribution
  const mpTotal = M ? 2 + 6 + CONTRIB_EVENTS.length : 0
  let mpDone = 0
  const tick = <T>(p: Promise<T>): Promise<T> =>
    p.then((v) => {
      if (M) report('mixpanel', ++mpDone, mpTotal)
      return v
    })
  if (M) report('mixpanel', 0, mpTotal)
  const seg = (event: string, extra: Partial<SegmentationParams> = {}, label = event) =>
    tick(segmentation({ event, from, to, unit: 'month', type: 'general', ...extra }, label))

  // Lecteurs distincts par page de fiche sur toute la période : comptes uniques sur une seule tranche
  const spanDays = Math.round((Date.parse(to) - Date.parse(from)) / 86400000) + 1
  const readersQ = (where: string, label: string) =>
    tick(
      segmentation(
        {
          event: 'page_viewed',
          from,
          to,
          type: 'unique',
          interval: spanDays,
          on: 'properties["page"]',
          where,
        },
        label
      )
    )
  const W_FICHES = `"/projects/" in properties["$current_url"]`
  const series = (v: SegValues) => {
    const s = Object.values(v)[0] ?? {}
    const m: Record<string, number> = {}
    for (const [d, n] of Object.entries(s)) m[ym(d)] = (m[ym(d)] ?? 0) + n
    return m
  }

  // Les réponses Mixpanel (surtout celles segmentées par page) sont volumineuses : chacune est
  // réduite dès réception dans les accumulateurs ci-dessous, puis libérée. Les appels étant de
  // toute façon sérialisés par le client Mixpanel, l'ordre ci-dessous ne coûte pas de temps.

  // a) Pages vues et visiteurs par mois : fixent l'axe des mois, nécessaire aux autres réductions
  const [pvByM, visByM] = await Promise.all([
    seg('page_viewed', { where: W.all }, 'page views').then(series),
    seg('page_viewed', { where: W.all, type: 'unique' }, 'visitors').then(series),
  ])

  // Mois : de l'ouverture (premier mois avec des pages vues) au mois courant
  // Sans Mixpanel : premier mois où une fiche a été créée
  const firstActive =
    (M
      ? Object.keys(pvByM).filter((k) => pvByM[k] > 0)
      : details.map((d) => ym(d.p.created_at ?? '')).filter(Boolean)
    ).sort()[0] ?? ym(to)
  const openingMonth = o.openingDate ? ym(o.openingDate) : firstActive
  const months = monthsBetween(openingMonth, ym(to))
  const idx = new Map(months.map((m, i) => [m, i]))
  const zeros = () => months.map(() => 0)
  const inRange = (byDate: Record<string, number>) => {
    let n = 0
    for (const d in byDate) if (idx.has(ym(d))) n += byDate[d]
    return n
  }
  if (M)
    for (const m of months)
      if (!pvByM[m])
        warnings.push(`Aucune page vue mesurée en ${m} (interruption possible du suivi).`)

  // b) Activité mensuelle par compte connecté (+ pages vues connectées par mois)
  const activity = new Map<string, Set<string>>() // userId -> mois actifs
  const connPvByM: Record<string, number> = {}
  const foldActivity = (vals: SegValues) => {
    for (const [uid, byDate] of Object.entries(vals)) {
      const counted = !!uid && uid !== 'undefined' && uid !== '$overall'
      for (const [d, n] of Object.entries(byDate)) {
        const m = ym(d)
        connPvByM[m] = (connPvByM[m] ?? 0) + n
        if (counted && n > 0 && idx.has(m)) {
          let ms = activity.get(uid)
          if (!ms) activity.set(uid, (ms = new Set()))
          ms.add(m)
        }
      }
    }
  }

  // c) Pages de contenu des membres connectés : fiches, 404, pages de groupes
  const ficheViews = new Map<string, Pair>()
  const groupPageViews = new Map<number, Pair>()
  const consAll = zeros(),
    consExcl = zeros()
  let unknownGroupViews = 0 // pages de groupes dont le slug n'existe plus (groupe renommé ou supprimé)
  let pageKeysAll = 0 // clés de la requête « toutes pages », et parmi elles les objets JSON
  let pageObjectKeysAll = 0
  let badPageKeys = 0
  const onBadPage = () => void badPageKeys++
  const blocked = pair(0, 0)
  const cause = { org: pair(0, 0), private: pair(0, 0), deleted: pair(0, 0) }
  const scan = (vals: SegValues, key: 'all' | 'excl') => {
    const cons = key === 'all' ? consAll : consExcl
    for (const k in vals) {
      const byDate = vals[k]
      if (key === 'all') {
        pageKeysAll++
        if (k.startsWith('{')) pageObjectKeysAll++
      }
      const pg = parsePage(k, onBadPage)
      const is404 = pg.name === 'page404'
      // pages d'édition : pas des consultations
      if (!is404 && (EDIT_NAME_RE.test(pg.name) || EDIT_URL_RE.test(pg.url))) continue
      const pslug = slugFrom(pg.url, PROJECT_RE)
      if (pslug) {
        const f = fiche.get(pslug)
        if (is404) {
          const n = inRange(byDate)
          if (!n) continue
          blocked[key] += n
          const vis = f?.p.publication_status
          ;(vis === 'private' ? cause.private : vis ? cause.org : cause.deleted)[key] += n
        } else if (f) {
          let n = 0
          for (const d in byDate) {
            const i = idx.get(ym(d))
            if (i === undefined) continue
            n += byDate[d]
            cons[i] += byDate[d]
          }
          if (!n) continue
          const cur = ficheViews.get(pslug) ?? pair(0, 0)
          cur[key] += n
          ficheViews.set(pslug, cur)
        }
        continue
      }
      if (is404) continue
      const gslug = slugFrom(pg.url, GROUP_RE)
      if (!gslug) continue
      const n = inRange(byDate)
      if (!n) continue
      // L'URL d'un groupe peut contenir son slug ou son identifiant numérique
      const gid = /^\d+$/.test(gslug)
        ? groups.has(Number(gslug))
          ? Number(gslug)
          : undefined
        : bySlug.get(gslug)
      if (gid === undefined) {
        if (key === 'all') unknownGroupViews += n
        continue
      }
      const cur = groupPageViews.get(gid) ?? pair(0, 0)
      cur[key] += n
      groupPageViews.set(gid, cur)
    }
  }

  // d) Lecteurs par fiche : une fiche a plusieurs onglets (pages) ; on retient l'onglet le plus lu
  // pour ne compter personne deux fois (estimation basse).
  const readers = new Map<string, Pair>()
  const scanReaders = (vals: SegValues, key: 'all' | 'excl') => {
    for (const k in vals) {
      const pg = parsePage(k, onBadPage)
      const slug = slugFrom(pg.url, PROJECT_RE)
      if (!slug || !fiche.has(slug) || pg.name === 'page404' || EDIT_NAME_RE.test(pg.name)) continue
      let n = 0
      for (const d in vals[k]) n += vals[k][d]
      const cur = readers.get(slug) ?? pair(0, 0)
      cur[key] = Math.max(cur[key], n)
      readers.set(slug, cur)
    }
  }

  // e) Contributeurs par action
  const actions = new Map<string, { label: string; users: Set<string>; exact?: boolean }>()
  const allContrib = new Set<string>()
  // Ordre d'affichage des actions fixé d'avance, quel que soit l'ordre d'arrivée des réponses
  if (M)
    for (const c of CONTRIB_EVENTS)
      if (!actions.has(c.group)) actions.set(c.group, { label: c.label, users: new Set() })
  const addUsers = (group: string, vals: SegValues) => {
    const a = actions.get(group)!
    for (const [uid, byDate] of Object.entries(vals)) {
      if (!uid || uid === 'undefined' || uid === '$overall') continue
      if (Object.entries(byDate).some(([d, n]) => n > 0 && idx.has(ym(d)))) {
        a.users.add(uid)
        allContrib.add(uid)
      }
    }
  }

  // Requêtes sautées (pas de comptes exclus) : comptées comme faites
  const skip = () => tick(Promise.resolve())
  const byUser = 'properties["$user_id"]'
  const byPage = 'properties["page"]'
  await Promise.all([
    readersQ(and(W.conn, W_FICHES), 'readers (all)').then((v) => scanReaders(v, 'all')),
    hasExcl
      ? readersQ(and(W.connExcl, W_FICHES), 'readers (excl)').then((v) => scanReaders(v, 'excl'))
      : skip(),
    seg('page_viewed', { where: W.conn, on: byUser }, 'activity by user').then(foldActivity),
    seg('page_viewed', { where: and(W.conn, W.content), on: byPage }, 'content pages (all)').then(
      (v) => scan(v, 'all')
    ),
    hasExcl
      ? seg(
          'page_viewed',
          { where: and(W.connExcl, W.content), on: byPage },
          'content pages (excl)'
        ).then((v) => scan(v, 'excl'))
      : skip(),
    // Sans Mixpanel, seule l'action « Commentaire » (lue dans la base) est renseignée
    seg('page_viewed', { where: and(W.conn, W.edit), on: byUser }, 'edit pages by user').then(
      (v) => M && addUsers('edit', v)
    ),
    ...CONTRIB_EVENTS.map((c) =>
      seg(c.event, { where: W.conn, on: byUser }).then((v) => M && addUsers(c.group, v))
    ),
  ])
  // Sans comptes exclus, les valeurs « excl » sont celles de « all »
  if (!hasExcl) {
    for (const v of ficheViews.values()) v.excl = v.all
    for (const v of groupPageViews.values()) v.excl = v.all
    for (const v of readers.values()) v.excl = v.all
    for (const v of [blocked, cause.org, cause.private, cause.deleted]) v.excl = v.all
    consAll.forEach((v, i) => (consExcl[i] = v))
  }
  if (badPageKeys) console.warn(`[dashboard] ${badPageKeys} clé(s) « page » illisible(s)`)
  stepDone('mixpanel', () => ({
    enabled: !!M,
    months: months.length,
    activeUsers: activity.size,
    viewedProjects: ficheViews.size,
    badPageKeys,
  }))
  report('compute', 0, 1)

  // Membres connectés par mois, nouveaux et fidèles
  const connAll = zeros(),
    connExcl = zeros(),
    newAll = zeros(),
    newExcl = zeros()
  const r2 = pair(0, 0),
    r3 = pair(0, 0),
    tot = pair(0, 0)
  for (const [uid, ms] of activity) {
    const ex = isExcl(uid)
    const sorted = [...ms].sort()
    for (const m of ms) {
      const i = idx.get(m)!
      connAll[i]++
      if (!ex) connExcl[i]++
    }
    const f = idx.get(sorted[0])!
    newAll[f]++
    if (!ex) newExcl[f]++
    tot.all++
    if (!ex) tot.excl++
    if (ms.size >= 2) {
      r2.all++
      if (!ex) r2.excl++
    }
    if (ms.size >= 3) {
      r3.all++
      if (!ex) r3.excl++
    }
  }

  // Taux de couverture : comptes de l'organisation déjà connectés (API) vus dans Mixpanel.
  // Calculé par année : comptes dont la dernière connexion (API) tombe dans l'année,
  // comparés à ceux d'entre eux que Mixpanel voit actifs cette même année.
  const toFactor = (r: number) => Math.min(5, Math.max(1, r > 0 ? 1 / r : 1))
  const loggedIn = users.filter((u) => u.last_login)
  const seen = loggedIn.filter((u) => activity.has(u.keycloak_id)).length
  // Sans Mixpanel : pas de correction (facteur 1)
  const ratio = M && loggedIn.length ? seen / loggedIn.length : 1
  const byYear: DashboardData['meta']['coverage']['byYear'] = {}
  for (const y of M ? [...new Set(months.map((m) => m.slice(0, 4)))] : []) {
    const inYear = loggedIn.filter((u) => (u.last_login as string).startsWith(y))
    const seenY = inYear.filter((u) =>
      [...(activity.get(u.keycloak_id) ?? [])].some((m) => m.startsWith(y))
    ).length
    // Trop peu de comptes pour une estimation fiable : on reprend le taux global
    const r = inYear.length >= 10 ? seenY / inYear.length : ratio
    byYear[y] = {
      apiLoggedIn: inYear.length,
      mixpanelSeen: seenY,
      ratio: Math.round(r * 1000) / 1000,
      factor: Math.round(toFactor(r) * 100) / 100,
    }
  }
  const factorByMonth = months.map((m) => byYear[m.slice(0, 4)]?.factor ?? 1)
  for (const [y, c] of Object.entries(byYear))
    if (c.ratio < 0.8)
      warnings.push(
        `${y} : Mixpanel ne voit que ${Math.round(c.ratio * 100)} % des comptes connectés, les indicateurs « membres » sont corrigés (x ${c.factor}).`
      )

  // Anonymes (bruts) : visiteurs et pages vues hors comptes identifiés
  const anonVisitors = months.map((m, i) => Math.max(0, (visByM[m] ?? 0) - connAll[i]))
  const anonPv = months.map((m) => Math.max(0, (pvByM[m] ?? 0) - (connPvByM[m] ?? 0)))

  if (unknownGroupViews)
    warnings.push(
      `${unknownGroupViews} visites de pages de groupes non rattachées (ancien slug de groupe renommé ou supprimé).`
    )
  if (pageKeysAll && !pageObjectKeysAll)
    warnings.push(
      "La propriété « page » n'est pas renvoyée comme objet : les pages 404 ne peuvent pas être distinguées."
    )

  // Agrégations
  const add = (m: Map<string, NamedViews>, key: string, label: string, v: Pair) => {
    const cur = m.get(key) ?? { key, label, views: pair(0, 0) }
    cur.views.all += v.all
    cur.views.excl += v.excl
    m.set(key, cur)
  }
  const sortTop = (m: Map<string, NamedViews>, n = 15) =>
    [...m.values()].sort((a, b) => b.views.all - a.views.all).slice(0, n)
  const cats = new Map<string, NamedViews>(),
    gDirect = new Map<string, NamedViews>(),
    gL1 = new Map<string, NamedViews>()
  const pDirect = new Map<string, NamedViews>(),
    pL1 = new Map<string, NamedViews>()
  for (const [slug, v] of ficheViews) {
    const f = fiche.get(slug)!
    for (const c of f.p.categories ?? []) add(cats, c.slug, c.name, v)
    const l1s = new Set<string>()
    for (const gid of f.groupIds) {
      const g = groups.get(gid)
      if (!g) continue
      add(gDirect, g.slug, g.name, v)
      l1s.add(g.l1)
    }
    for (const l1 of l1s) add(gL1, l1, l1, v)
  }
  for (const [gid, v] of groupPageViews) {
    const g = groups.get(gid)!
    add(pDirect, g.slug, g.name, v)
    add(pL1, g.l1, g.l1, v)
  }

  // Contributeurs. Commentaires : auteurs exacts lus dans la base (remplacent l'outil de mesure pour cette action)
  const commenters = new Set<string>()
  for (const d of details)
    for (const c of d.comments)
      if (idx.has(c.m)) {
        commenters.add(c.author)
        allContrib.add(c.author)
      }
  actions.set('comment', { label: 'Commentaire', users: commenters, exact: true })
  const countPair = (s: Set<string>) => pair(s.size, [...s].filter((u) => !isExcl(u)).length)
  const contributors = countPair(allContrib)

  // Fiches
  const createdByMonth = zeros()
  for (const d of details) {
    const i = idx.get(ym(d.p.created_at))
    if (i !== undefined) createdByMonth[i]++
  }
  const vis = { public: 0, org: 0, private: 0 }
  const neverViewed = pair(0, 0)
  let fichesWithComments = 0,
    commentsTotal = 0
  for (const d of details) {
    const s = d.p.publication_status as keyof typeof vis
    if (s in vis) vis[s]++
    const v = ficheViews.get(d.p.slug)
    if (!v?.all) neverViewed.all++
    if (!v?.excl) neverViewed.excl++
    if (d.comments.length) fichesWithComments++
    commentsTotal += d.comments.length
  }
  const ficheItem = (slug: string) => ({
    key: slug,
    label: fiche.get(slug)!.p.title,
    views: ficheViews.get(slug) ?? pair(0, 0),
    readers: readers.get(slug) ?? pair(0, 0),
    visibility: fiche.get(slug)!.p.publication_status,
  })
  const top = [...ficheViews.entries()]
    .sort((a, b) => b[1].all - a[1].all)
    .slice(0, 10)
    .map(([slug]) => ficheItem(slug))
  const topByReaders = [...readers.entries()]
    .sort((a, b) => b[1].all - a[1].all)
    .slice(0, 10)
    .map(([slug]) => ficheItem(slug))

  // Facteur moyen pondéré par les consultations, pour les indicateurs sans découpage mensuel
  const consTot = consAll.reduce((a, b) => a + b, 0)
  const factor = consTot
    ? consAll.reduce((a, v, i) => a + v * factorByMonth[i], 0) / consTot
    : toFactor(ratio)
  stepDone('compute', () => ({ warnings: warnings.length }))

  return {
    schemaVersion: 1,
    meta: {
      orgCode: o.orgCode,
      orgName: (org as any).title ?? (org as any).name ?? o.orgCode,
      portalHost: o.portalHost,
      generatedAt: new Date().toISOString(),
      months,
      openingMonth,
      excludedAccounts: {
        labels: excludedUsers.map((u) => `${u.given_name} ${u.family_name}`.trim()),
        resolved: excludedUsers.length,
      },
      sources: { mixpanel: !!M, ...(mixpanelError ? { mixpanelError } : {}) },
      coverage: {
        apiLoggedIn: loggedIn.length,
        mixpanelSeen: seen,
        ratio: Math.round(ratio * 1000) / 1000,
        factor: Math.round(factor * 100) / 100,
        byYear,
        factorByMonth,
      },
      warnings,
    },
    funnel: {
      invited: users.length,
      activated: users.filter((u) => u.email_verified).length,
      loggedIn: loggedIn.length,
      contributors,
    },
    usage: {
      connectedByMonth: { all: connAll, excl: connExcl },
      newConnectedByMonth: { all: newAll, excl: newExcl },
      returning: { atLeast2Months: r2, atLeast3Months: r3, total: tot },
      anonymous: { visitorsByMonth: anonVisitors, pageviewsByMonth: anonPv },
    },
    content: {
      total: details.length,
      byVisibility: vis,
      createdByMonth,
      neverViewed,
    },
    interest: {
      consultationsByMonth: { all: consAll, excl: hasExcl ? consExcl : consAll },
      topFiches: top,
      topFichesByReaders: topByReaders,
      categories: sortTop(cats),
      fichesByGroup: { direct: sortTop(gDirect), level1: sortTop(gL1) },
      groupPages: { direct: sortTop(pDirect), level1: sortTop(pL1) },
    },
    access: { blocked, byCause: cause },
    community: {
      contributors,
      byAction: [...actions.entries()].map(([key, a]) => ({
        key,
        label: a.label,
        users: countPair(a.users),
        ...(a.exact ? { exact: true } : {}),
      })),
      comments: { fichesWithComments, total: commentsTotal },
    },
  }
}
