// Calcule le JSON du tableau de bord d'un portail à partir de l'API Projects et de Mixpanel.
import {
  createMixpanelClient,
  whereHost,
  whereConnected,
  whereNotUsers,
  and,
  type MixpanelOptions,
  type SegmentationParams,
  type SegValues,
} from './mixpanelApi'
import { createProjectsClient, mapLimit, type ApiGroupNode, type ApiProject } from './projectsApi'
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

/** Lit la clé de segment de properties["page"] : objet JSON {name,url} ou, à défaut, une URL. */
function parsePage(key: string): { name: string; url: string } {
  try {
    const p = JSON.parse(key)
    if (p && typeof p === 'object') return { name: String(p.name ?? ''), url: String(p.url ?? '') }
  } catch (err) {
    console.error('parsePage error', err)
  }
  return { name: '', url: key }
}
const slugFrom = (url: string, seg: string) => url.match(new RegExp(`/${seg}/([^/?#]+)`))?.[1]

export async function buildDashboard(o: BuildOptions): Promise<DashboardData> {
  const warnings: string[] = []
  // Un écouteur défaillant ne doit jamais interrompre le calcul
  const report = (step: DashboardStep, done: number, total: number) => {
    if (!o.onProgress) return
    const [a, b] = STEP_RANGE[step]
    const percent = Math.round(a + (b - a) * (total > 0 ? Math.min(1, done / total) : 1))
    try {
      o.onProgress({ step, done, total, percent })
    } catch (err) {
      console.error('[dashboard] onProgress error', err)
    }
  }
  const P = createProjectsClient({
    baseUrl: o.projectsApiUrl,
    authorization: o.projectsAuthorization,
  })
  const M = o.mixpanel ? createMixpanelClient(o.mixpanel) : null
  // Sans Mixpanel, chaque requête renvoie un résultat vide : la suite tourne sans appel réseau.
  const segmentation = (p: SegmentationParams): Promise<SegValues> =>
    M ? M.segmentation(p) : Promise.resolve({})
  if (!M)
    warnings.push("Mixpanel non configuré : seules les données de l'API Projects sont affichées.")

  // ---------- 1. API Projects ----------
  report('organization', 0, 1)
  const org = await P.organization(o.orgCode)
  report('directory', 0, 1)
  const [users, allProjects, hierarchy] = await Promise.all([
    P.users(org.id),
    P.projects(o.orgCode),
    P.groupHierarchy(o.orgCode),
  ])
  const testRe = new RegExp(o.testProjectPattern ?? '^\\s*test', 'i')
  const projects = allProjects.filter((p) => !testRe.test(p.title ?? ''))
  if (projects.length < allProjects.length)
    warnings.push(`${allProjects.length - projects.length} fiche(s) de test exclue(s).`)

  const excludedSet = new Set(o.excludedEmails.map((e) => e.trim().toLowerCase()).filter(Boolean))
  const excludedUsers = users.filter((u) => excludedSet.has((u.email || '').toLowerCase()))
  const excludedIds = excludedUsers.map((u) => u.keycloak_id)
  if (excludedUsers.length < excludedSet.size)
    warnings.push(
      `${excludedSet.size - excludedUsers.length} compte(s) à exclure introuvable(s) dans l'organisation.`
    )
  const isExcl = (id: string) => excludedIds.includes(id)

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

  // Détail et groupes porteurs de chaque fiche (5 appels simultanés au plus)
  let projectsDone = 0
  report('projects', 0, projects.length)
  const details = await mapLimit(projects, 5, async (p: ApiProject) => {
    const r = await projectDetails(p)
    report('projects', ++projectsDone, projects.length)
    return r
  })
  async function projectDetails(p: ApiProject) {
    const [d, g] = await Promise.all([P.projectDetail(p.id), P.projectGroups(p.id)])
    const gids = [...new Set(g.map((x: any) => (x.people_group ?? x.group ?? x).id as number))]
    // Commentaires : appelés seulement si la fiche en a (auteurs exacts, réponses comprises)
    const nb = d.modules?.comments ?? 0
    const comments: Array<{ author: string; created_at: string }> = []
    if (nb > 0) {
      const flat = (list: any[]): any[] => list.flatMap((c) => [c, ...flat(c.replies ?? [])])
      for (const c of flat(await P.projectComments(p.id))) {
        if (c.deleted_at) continue
        const a = c.author?.keycloak_id ?? (c.author?.id != null ? `id:${c.author.id}` : null)
        if (a) comments.push({ author: a, created_at: c.created_at })
      }
    }
    return { p, comments, groupIds: gids }
  }
  const fiche = new Map(details.map((d) => [d.p.slug, d]))

  // ---------- 2. Mixpanel ----------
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
  const seg = (event: string, extra: Partial<SegmentationParams> = {}) =>
    tick(segmentation({ event, from, to, unit: 'month', type: 'general', ...extra }))

  // Lecteurs distincts par page de fiche sur toute la période : comptes uniques sur une seule tranche
  const spanDays = Math.round((Date.parse(to) - Date.parse(from)) / 86400000) + 1
  const readersQ = (where: string) =>
    tick(
      segmentation({
        event: 'page_viewed',
        from,
        to,
        type: 'unique',
        interval: spanDays,
        on: 'properties["page"]',
        where,
      })
    )
  // Requêtes sautées (pas de comptes exclus) : comptées comme faites
  const skip = () => tick(Promise.resolve(null))
  const W_FICHES = `"/projects/" in properties["$current_url"]`
  const [readersAll, readersExcl] = await Promise.all([
    readersQ(and(W.conn, W_FICHES)),
    excludedIds.length ? readersQ(and(W.connExcl, W_FICHES)) : skip(),
  ])

  const [pvAll, visAll, perUser, pagesAll, pagesExcl, editUsers, ...contrib] = await Promise.all([
    seg('page_viewed', { where: W.all }),
    seg('page_viewed', { where: W.all, type: 'unique' }),
    seg('page_viewed', { where: W.conn, on: 'properties["$user_id"]' }),
    seg('page_viewed', { where: and(W.conn, W.content), on: 'properties["page"]' }),
    excludedIds.length
      ? seg('page_viewed', { where: and(W.connExcl, W.content), on: 'properties["page"]' })
      : skip(),
    seg('page_viewed', { where: and(W.conn, W.edit), on: 'properties["$user_id"]' }),
    ...CONTRIB_EVENTS.map((c) => seg(c.event, { where: W.conn, on: 'properties["$user_id"]' })),
  ])
  report('compute', 0, 1)

  // Mois : de l'ouverture (premier mois avec des pages vues) au mois courant
  const series = (v: SegValues) => {
    const s = Object.values(v)[0] ?? {}
    const m: Record<string, number> = {}
    for (const [d, n] of Object.entries(s)) m[ym(d)] = (m[ym(d)] ?? 0) + n
    return m
  }
  const pvByM = series(pvAll)
  const visByM = series(visAll)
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
  if (M)
    for (const m of months)
      if (!pvByM[m])
        warnings.push(`Aucune page vue mesurée en ${m} (interruption possible du suivi).`)

  // Activité mensuelle par compte connecté
  const activity = new Map<string, Set<string>>() // userId -> mois actifs
  for (const [uid, byDate] of Object.entries(perUser)) {
    if (!uid || uid === 'undefined' || uid === '$overall') continue
    for (const [d, n] of Object.entries(byDate))
      if (n > 0 && idx.has(ym(d))) {
        if (!activity.has(uid)) activity.set(uid, new Set())
        activity.get(uid)!.add(ym(d))
      }
  }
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
  const connPvByM: Record<string, number> = {}
  for (const byDate of Object.values(perUser))
    for (const [d, n] of Object.entries(byDate)) connPvByM[ym(d)] = (connPvByM[ym(d)] ?? 0) + n
  const anonPv = months.map((m) => Math.max(0, (pvByM[m] ?? 0) - (connPvByM[m] ?? 0)))

  // Pages de contenu des membres connectés : fiches, 404, pages de groupes
  const ficheViews = new Map<string, Pair>()
  const groupPageViews = new Map<number, Pair>()
  const consAll = zeros(),
    consExcl = zeros()
  let unknownGroupViews = 0 // pages de groupes dont le slug n'existe plus (groupe renommé ou supprimé)
  const blocked = pair(0, 0)
  const cause = { org: pair(0, 0), private: pair(0, 0), deleted: pair(0, 0) }
  const scan = (vals: SegValues | null, key: 'all' | 'excl') => {
    if (!vals) return
    for (const [k, byDate] of Object.entries(vals)) {
      const pg = parsePage(k)
      const n = Object.entries(byDate).reduce((s, [d, v]) => (idx.has(ym(d)) ? s + v : s), 0)
      if (!n) continue
      const pslug = slugFrom(pg.url, 'projects')
      const gslug = slugFrom(pg.url, 'group')
      const isEdit = /edit/i.test(pg.name) || /\/edit(\b|\/|\?|$)/i.test(pg.url) // pages d'édition : pas des consultations
      if (isEdit && pg.name !== 'page404') continue
      if (pslug) {
        const f = fiche.get(pslug)
        if (pg.name === 'page404') {
          blocked[key] += n
          const vis = f?.p.publication_status
          ;(vis === 'private' ? cause.private : vis ? cause.org : cause.deleted)[key] += n
        } else if (f) {
          const cur = ficheViews.get(pslug) ?? pair(0, 0)
          cur[key] += n
          ficheViews.set(pslug, cur)
          for (const [d, v] of Object.entries(byDate)) {
            const i = idx.get(ym(d))
            if (i !== undefined) (key === 'all' ? consAll : consExcl)[i] += v
          }
        }
      } else if (gslug && pg.name !== 'page404') {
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
  }
  scan(pagesAll, 'all')
  scan(pagesExcl ?? pagesAll, 'excl')
  if (unknownGroupViews)
    warnings.push(
      `${unknownGroupViews} visites de pages de groupes non rattachées (ancien slug de groupe renommé ou supprimé).`
    )
  if (
    pagesAll &&
    Object.keys(pagesAll).length &&
    Object.keys(pagesAll).every((k) => !k.startsWith('{'))
  )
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

  // Contributeurs
  const actions = new Map<string, { label: string; users: Set<string>; exact?: boolean }>()
  const allContrib = new Set<string>()
  const addUsers = (group: string, label: string, vals: SegValues) => {
    const a = actions.get(group) ?? { label, users: new Set<string>() }
    for (const [uid, byDate] of Object.entries(vals)) {
      if (!uid || uid === 'undefined' || uid === '$overall') continue
      if (Object.entries(byDate).some(([d, n]) => n > 0 && idx.has(ym(d)))) {
        a.users.add(uid)
        allContrib.add(uid)
      }
    }
    actions.set(group, a)
  }
  // Sans Mixpanel, seule l'action « Commentaire » (lue dans la base) est renseignée
  if (M) {
    CONTRIB_EVENTS.forEach((c, i) => addUsers(c.group, c.label, contrib[i] as SegValues))
    addUsers('edit', 'Modification de fiche', editUsers)
  }
  // Commentaires : auteurs exacts lus dans la base (remplacent l'outil de mesure pour cette action)
  const commenters = new Set<string>()
  for (const d of details)
    for (const c of d.comments)
      if (idx.has(ym(c.created_at))) {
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
  for (const d of details) {
    const s = d.p.publication_status as keyof typeof vis
    if (s in vis) vis[s]++
  }
  // Lecteurs par fiche : une fiche a plusieurs onglets (pages) ; on retient l'onglet le plus lu
  // pour ne compter personne deux fois (estimation basse).
  const readers = new Map<string, Pair>()
  const scanReaders = (vals: SegValues | null, key: 'all' | 'excl') => {
    if (!vals) return
    for (const [k, byDate] of Object.entries(vals)) {
      const pg = parsePage(k)
      const slug = slugFrom(pg.url, 'projects')
      if (!slug || !fiche.has(slug) || pg.name === 'page404' || /edit/i.test(pg.name)) continue
      const n = Object.values(byDate).reduce((a, b) => a + b, 0)
      const cur = readers.get(slug) ?? pair(0, 0)
      cur[key] = Math.max(cur[key], n)
      readers.set(slug, cur)
    }
  }
  scanReaders(readersAll, 'all')
  scanReaders(readersExcl ?? readersAll, 'excl')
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
      sources: { mixpanel: !!M },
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
      neverViewed: pair(
        details.filter((d) => !ficheViews.get(d.p.slug)?.all).length,
        details.filter((d) => !ficheViews.get(d.p.slug)?.excl).length
      ),
    },
    interest: {
      consultationsByMonth: { all: consAll, excl: excludedIds.length ? consExcl : consAll },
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
      comments: {
        fichesWithComments: details.filter((d) => d.comments.length > 0).length,
        total: details.reduce((s, d) => s + d.comments.length, 0),
      },
    },
  }
}
