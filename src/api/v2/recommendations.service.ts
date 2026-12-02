import {
  getRandomProjectsRecommendationsForUser as fetchRandomProjectsRecommendationsForUser,
  getRecommendationsUsers as fetchRecommendationsUsers,
  getRecommendationsProjects as fetchRecommendationsProjects,
  getRecommendationsGroups as fetchRecommendationsGroups,
  getRecommendationsPublications as fetchRecommendationsPublications,
} from 'shared-projects-frontend/apis'
import type {
  OrganizationModel,
  QueryFilterDocument,
  QueryFilterGroup,
  QueryFilterProject,
  QueryFilterRecomendation,
  QueryFilterUser,
} from 'shared-projects-frontend/models'
import type { UseAsyncApiConfig, UseAsyncPaginationApiConfig } from '@/api/v2/base.service'
import type { RefOrRaw } from '~/interfaces/utils'
import { onlyRefs } from '@/functs/onlyRefs'

const DEFAULT_CONFIG = {}

type Config = UseAsyncApiConfig<QueryFilterRecomendation>

export const getProjectsRecommendationsForUser = (
  organizationCode: RefOrRaw<OrganizationModel['code']>,
  config: UseAsyncPaginationApiConfig<QueryFilterProject> = {}
) => {
  const { translateProjects } = useAutoTranslate()
  const key = computed(() => `${unref(organizationCode)}::user-recomendations-projects`)

  return useAsyncPaginationAPI(
    key,
    ({ config }) =>
      fetchRecommendationsProjects(unref(organizationCode), {
        ...DEFAULT_CONFIG,
        ...config,
      }),
    {
      translate: (data) => translateProjects(data),
      watch: onlyRefs([organizationCode]),
      ...config,
    }
  )
}

export const getRandomProjectsRecommendationsForUser = (
  organizationCode: RefOrRaw<OrganizationModel['code']>,
  config: Config = {}
) => {
  const { translateProjects } = useAutoTranslate()
  const key = computed(() => `${unref(organizationCode)}::user-recomendations-projects-random`)

  return useAsyncAPI(
    key,
    ({ config }) =>
      fetchRandomProjectsRecommendationsForUser(unref(organizationCode), {
        ...DEFAULT_CONFIG,
        ...config,
      }),
    {
      translate: translateProjects,
      watch: onlyRefs([organizationCode]),
      ...config,
    }
  )
}

export const getUsersRecommendationsForUser = (
  organizationCode: RefOrRaw<OrganizationModel['code']>,
  config: UseAsyncPaginationApiConfig<QueryFilterUser> = {}
) => {
  const { translateUsers } = useAutoTranslate()
  const key = computed(() => `${unref(organizationCode)}::user-recomendations-users`)

  return useAsyncPaginationAPI(
    key,
    ({ config }) =>
      fetchRecommendationsUsers(unref(organizationCode), {
        ...DEFAULT_CONFIG,
        ...config,
      }),
    {
      translate: (data) => translateUsers(data),
      watch: onlyRefs([organizationCode]),
      ...config,
    }
  )
}

export const getRandomUsersRecommendationsForUser = (
  organizationCode: RefOrRaw<OrganizationModel['code']>,
  config: Config = {}
) => {
  const { translateUsers } = useAutoTranslate()
  const key = computed(() => `${unref(organizationCode)}::user-recomendations-users-random`)

  return useAsyncAPI(
    key,
    ({ config }) =>
      fetchRecommendationsUsers(unref(organizationCode), {
        ...DEFAULT_CONFIG,
        ...config,
      }),
    {
      translate: translateUsers,
      watch: onlyRefs([organizationCode]),
      ...config,
    }
  )
}

// new

export const getGroupsRecommendationsForUser = (
  organizationCode: RefOrRaw<OrganizationModel['code']>,
  config: UseAsyncPaginationApiConfig<QueryFilterGroup> = {}
) => {
  const { translateGroups } = useAutoTranslate()
  const key = computed(() => `${unref(organizationCode)}::recomendations::groups`)

  return useAsyncPaginationAPI(
    key,
    ({ config }) =>
      fetchRecommendationsGroups(unref(organizationCode), {
        ...DEFAULT_CONFIG,
        ...config,
      }),
    {
      translate: (data) => translateGroups(data),
      watch: onlyRefs([organizationCode]),
      ...config,
    }
  )
}

export const getPublicationsRecommendationsForUser = (
  organizationCode: RefOrRaw<OrganizationModel['code']>,
  config: UseAsyncPaginationApiConfig<QueryFilterDocument> = {}
) => {
  const { translateResearcherDocuments } = useAutoTranslate()
  const key = computed(() => `${unref(organizationCode)}::recomendations::publications`)

  return useAsyncPaginationAPI(
    key,
    ({ config }) =>
      fetchRecommendationsPublications(unref(organizationCode), {
        ...DEFAULT_CONFIG,
        ...config,
      }),
    {
      translate: (data) => translateResearcherDocuments(data),
      watch: onlyRefs([organizationCode]),
      ...config,
    }
  )
}
