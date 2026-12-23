// Client minimal de l'API Projects pour le tableau de bord.
// Authentification : jeton du compte de service (runtimeConfig.dashboard.projectsApiToken) si présent,
// sinon le jeton de l'admin qui consulte le tableau de bord (en-tête Authorization relayé).

import { describeBody, describeError, type DashboardDebug } from './debugLog'

export interface ProjectsClientOptions {
  baseUrl: string
  authorization: string
}

// Seuls les champs utiles au tableau de bord sont conservés : les réponses brutes (descriptions,
// images…) sont libérées page par page, ce qui borne la mémoire sur les grands portails.
export interface ApiUser {
  keycloak_id: string
  email: string // en minuscules
  given_name: string
  family_name: string
  email_verified: boolean
  last_login: string | null
}
export interface ApiProject {
  id: string
  slug: string
  title: string
  publication_status: 'public' | 'org' | 'private' | string
  created_at: string
  categories: Array<{ slug: string; name: string }>
}
export interface ApiComment {
  author: string // keycloak_id, ou « id:<pk> » à défaut
  created_at: string
}
export interface ApiGroupNode {
  id: number
  slug: string
  name: string
  children?: ApiGroupNode[]
}

const toUser = (u: any): ApiUser => ({
  keycloak_id: u.keycloak_id,
  email: String(u.email ?? '').toLowerCase(),
  given_name: u.given_name ?? '',
  family_name: u.family_name ?? '',
  email_verified: !!u.email_verified,
  last_login: u.last_login ?? null,
})
const toProject = (p: any): ApiProject => ({
  id: p.id,
  slug: p.slug,
  title: p.title,
  publication_status: p.publication_status,
  created_at: p.created_at,
  categories: (p.categories ?? []).map((c: any) => ({ slug: c.slug, name: c.name })),
})
const toGroupId = (x: any): number => (x.people_group ?? x.group ?? x).id
/** Aplatit un commentaire et ses réponses, sans les supprimés ni ceux sans auteur. */
const toComments = (c: any): ApiComment[] => {
  const out: ApiComment[] = []
  const visit = (x: any) => {
    if (!x.deleted_at) {
      const a = x.author?.keycloak_id ?? (x.author?.id != null ? `id:${x.author.id}` : null)
      if (a) out.push({ author: a, created_at: x.created_at })
    }
    for (const r of x.replies ?? []) visit(r)
  }
  visit(c)
  return out
}

export function createProjectsClient(opts: ProjectsClientOptions, debug?: DashboardDebug) {
  const headers = { Authorization: opts.authorization, Accept: 'application/json' }

  async function get<T>(path: string): Promise<T> {
    const url = path.startsWith('http') ? path : `${opts.baseUrl}${path}`
    // Chemin seul, sans paramètres
    const where = () => url.replace(/^https?:\/\/[^/]+/, '').split('?')[0]
    return await $fetch<T>(url, {
      headers,
      retry: 2,
      retryDelay: 500,
      // Appelés à chaque tentative, y compris celles suivies d'une nouvelle tentative
      onRequestError: ({ error }) =>
        debug?.('projects api attempt failed', { path: where(), ...describeError(error) }),
      onResponseError: ({ response }) =>
        debug?.('projects api attempt rejected', {
          path: where(),
          status: response.status,
          body: describeBody(response._data),
        }),
    })
  }

  // Parcourt toutes les pages ; `map` réduit chaque élément dès réception.
  async function getAll<R>(path: string, map: (x: any) => R): Promise<R[]> {
    const out: R[] = []
    let next: string | null = path
    while (next) {
      const page: { results: any[]; next: string | null } = await get(next)
      for (const x of page.results) out.push(map(x))
      next = page.next
    }
    return out
  }

  return {
    organization: (code: string) =>
      get<{ id: number; code: string; title?: string; name?: string }>(`/v1/organization/${code}/`),
    users: (orgPk: number) =>
      getAll(
        `/v1/user/admin-list/?current_org_role=admins,facilitators,users,viewers&ordering=-created_at&current_org_pk=${orgPk}&limit=100&offset=0`,
        toUser
      ),
    projects: (code: string) => getAll(`/v1/project/?organizations=${code}&limit=100`, toProject),
    projectGroups: (id: string) => getAll(`/v1/project/${id}/group/?limit=100`, toGroupId),
    // Commentaires d'une fiche, réponses comprises (auteur = $user_id de l'outil de mesure)
    projectComments: async (id: string) =>
      (await getAll(`/v1/project/${id}/comment/?limit=100`, toComments)).flat(),
    groupHierarchy: (code: string) =>
      get<ApiGroupNode>(`/v1/organization/${code}/people-groups-hierarchy/?depth=6`),
  }
}

// Exécute fn sur chaque élément avec au plus `limit` appels simultanés.
export async function mapLimit<T, R>(
  items: T[],
  limit: number,
  fn: (x: T) => Promise<R>
): Promise<R[]> {
  const out: R[] = new Array(items.length)
  let i = 0
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (i < items.length) {
      const k = i++
      out[k] = await fn(items[k])
    }
  })
  await Promise.all(workers)
  return out
}
