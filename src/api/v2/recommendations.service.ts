import {
  getRecommendationsUsers as fetchRecommendationsUsers,
  getRecommendationsProjects as fetchRecommendationsProjects,
  getRecommendationsGroups as fetchRecommendationsGroups,
  getRecommendationsPublications as fetchRecommendationsPublications,
} from 'shared-projects-frontend/apis'
import type {
  OrganizationModel,
  QueryFilterRecommendationDocument,
  QueryFilterRecommendationGroup,
  QueryFilterRecommendationProject,
  QueryFilterRecommendationUser,
} from 'shared-projects-frontend/models'
import type { UseAsyncPaginationApiConfig } from '@/api/v2/base.service'
import type { RefOrRaw } from '~/interfaces/utils'
import { onlyRefs } from '@/functs/onlyRefs'

const DEFAULT_CONFIG = {}

export const getProjectsRecommendationsForUser = (
  organizationCode: RefOrRaw<OrganizationModel['code']>,
  config: UseAsyncPaginationApiConfig<QueryFilterRecommendationProject> = {}
) => {
  const { translateProjects } = useAutoTranslate()
  const key = computed(() => `${unref(organizationCode)}::recommendations::projects`)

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

export const getUsersRecommendationsForUser = (
  organizationCode: RefOrRaw<OrganizationModel['code']>,
  config: UseAsyncPaginationApiConfig<QueryFilterRecommendationUser> = {}
) => {
  const { translateUsers } = useAutoTranslate()
  const key = computed(() => `${unref(organizationCode)}::recommendations::users`)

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

export const getGroupsRecommendationsForUser = (
  organizationCode: RefOrRaw<OrganizationModel['code']>,
  config: UseAsyncPaginationApiConfig<QueryFilterRecommendationGroup> = {}
) => {
  const { translateGroups } = useAutoTranslate()
  const key = computed(() => `${unref(organizationCode)}::recommendations::groups`)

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
  config: UseAsyncPaginationApiConfig<QueryFilterRecommendationDocument> = {}
) => {
  const { translateResearcherDocuments } = useAutoTranslate()
  const key = computed(() => `${unref(organizationCode)}::recommendations::publications`)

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
