import type { QueryFilterSearch } from 'shared-projects-frontend/models'
import { deepToRaw } from '~/functs/utils'
import { isEqual } from 'es-toolkit'

const MAX_LIMIT_SEARCH = 30

// sort modes of the backend search (`sort_by` query parameter)
export const SEARCH_SORT_BY = [
  'relevance',
  '-created_at',
  '-updated_at',
  '-views',
  '-follows',
  '-popularity',
  'name',
  '-name',
] as const
export type SearchSortBy = (typeof SEARCH_SORT_BY)[number]
export const DEFAULT_SEARCH_SORT_BY: SearchSortBy = 'relevance'

// i18n key of each sort mode label
export const SEARCH_SORT_BY_LABELS: Record<SearchSortBy, string> = {
  relevance: 'search.sort.relevance',
  '-created_at': 'search.sort.recently-created',
  '-updated_at': 'search.sort.recently-updated',
  '-views': 'search.sort.most-viewed',
  '-follows': 'search.sort.most-followed',
  '-popularity': 'search.sort.most-popular',
  name: 'search.sort.name-asc',
  '-name': 'search.sort.name-desc',
}

// project life statuses that can be filtered on (`life_status`, projects only)
export const PROJECT_LIFE_STATUSES = ['running', 'completed', 'canceled', 'toreview'] as const
export type ProjectLifeStatus = (typeof PROJECT_LIFE_STATUSES)[number]
// select value meaning "no life status filter", never sent to the api
export const ALL_LIFE_STATUSES = 'all'
export type LifeStatusChoice = ProjectLifeStatus | typeof ALL_LIFE_STATUSES

// search options not (yet) declared in the shared QueryFilterSearch model
export type SearchQuery = QueryFilterSearch & {
  sort_by?: SearchSortBy
  life_status?: ProjectLifeStatus | null
  // route query values are strings
  in_my_groups?: boolean | 'true' | 'false'
}

export const sanitizeSearchQuery = (query: QueryFilterSearch): QueryFilterSearch => {
  if (!Array.isArray(query.tags)) {
    query.tags = []
  }

  if (!Array.isArray(query.categories)) {
    query.categories = []
  }
  if (!Array.isArray(query.skills)) {
    query.skills = []
  }

  if (query.limit && typeof query.limit !== 'string') {
    query.limit = parseInt(query.limit.toString()) || MAX_LIMIT_SEARCH
  } else {
    query.limit = MAX_LIMIT_SEARCH
  }

  return query
}

export const useSearchV2 = (defaultValue: QueryFilterSearch = {}) => {
  const { query, setQuery, setQuerys, toggleQuery, removeQuery } = useQuery<QueryFilterSearch>(
    sanitizeSearchQuery({
      ...(defaultValue || {}),
      modules: ['members', 'subgroups'],
    }),
    {
      getRouteQuery: true,
      setRouteQuery: true,
    }
  )

  // TODO: fix this in shared projects repo
  const q = query.value as typeof query.value & { search?: string }
  const search = ref(q?.search || '')

  const sanitizeQuery = computed(() => sanitizeSearchQuery(deepToRaw(query.value)))

  // safeQuery
  watch(
    query,
    (nnew, old) => {
      if (!isEqual(sanitizeSearchQuery(deepToRaw(nnew)), deepToRaw(old))) {
        setQuerys(sanitizeSearchQuery(deepToRaw(nnew)))
      }
    },
    { deep: true }
  )

  return {
    query: sanitizeQuery,
    setQuery,
    toggleQuery,
    setQuerys,
    removeQuery,
    search,
  }
}
