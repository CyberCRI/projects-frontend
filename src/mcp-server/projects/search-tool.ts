import {
  searchAll,
  searchGroups,
  searchProjects,
  searchUser,
  getAllTagsById,
} from 'shared-projects-frontend/apis'
import { SORBOBOT_EXTRA, sorbobotIsEnabled } from '~/mcp-server/sorbobot/sorbobot-tool'
import type { McpServer, ServerContext } from '@modelcontextprotocol/server'
import type { QueryFilterSearch } from 'shared-projects-frontend/models'
import { mapPeopleGroupPreview, mapUserPreview } from './user-tool'
import { mcpOptions, orgCode, resultFromTool } from './base'
import type { Config } from 'shared-projects-frontend/apis'
import { mapProjectPreview } from './project-tool'
import { omitBy } from 'es-toolkit'
import N from './zod-schema-utils'
import { z } from 'zod'

// ---- search options ----
// keep in sync with the backend (projects-backend apps/search/ordering.py and
// apps/search/filters.py) and the search UI (src/composables/useSearch.ts)

// sort modes available for each kind of result
const SORTS_PROJECTS = [
  'relevance',
  '-created_at',
  'created_at',
  '-updated_at',
  'updated_at',
  '-views',
  '-follows',
  '-popularity',
  'name',
  '-name',
] as const
const SORTS_PEOPLE = [
  'relevance',
  '-created_at',
  'created_at',
  '-updated_at',
  'updated_at',
  '-popularity',
  'name',
  '-name',
] as const
const SORTS_GROUPS = [
  'relevance',
  '-created_at',
  'created_at',
  '-updated_at',
  'updated_at',
  'name',
  '-name',
] as const

const SORT_BY_DESCRIPTION =
  'How to sort the results (default: relevance to the query terms). A "-" prefix means descending order (e.g. "-created_at" = most recently created first).'

const sortByInput = <T extends readonly [string, ...string[]]>(values: T, extra = '') =>
  z.enum(values).optional().nullable().describe(`${SORT_BY_DESCRIPTION} ${extra}`.trim())

// optional: without terms, the results are the ones matching the filters only
// (list endpoint, no full-text search)
const QUERY_TERMS_INPUT = N.string().describe(
  'The search query terms. Leave empty to get everything matching the other filters only (e.g. "projects near Paris", "groups created this year"): never use a generic word such as "project", "people" or "group" as query terms.'
)

const IN_MY_GROUPS_INPUT = N.boolean().describe(
  'Only results related to the groups the current user is a member of: those groups, their other members and their projects. Needs a logged-in user, ignored otherwise.'
)

const LIFE_STATUS_INPUT = z
  .enum(['running', 'completed', 'canceled', 'toreview'])
  .optional()
  .nullable()
  .describe('Only projects with this life status')

const LANGUAGES_INPUT = N.array(z.string()).describe(
  'Language codes to filter by (e.g. "en", "fr"): language of the projects, interface language of the people'
)

const dateInput = (description: string) =>
  z.iso.date().optional().nullable().describe(`${description} (YYYY-MM-DD, inclusive)`)

const LAST_LOGIN_NOTE = ' (for people: their last login date)'

// created_at of the item / SearchObject.last_update
const dateRangeInputs = (updatedNote = '') => ({
  createdAfter: dateInput('Only results created on or after this date'),
  createdBefore: dateInput('Only results created on or before this date'),
  updatedAfter: dateInput(`Only results last updated on or after this date${updatedNote}`),
  updatedBefore: dateInput(`Only results last updated on or before this date${updatedNote}`),
})

// geocoded locations of projects and groups (people have none)
const geoInputs = (note = '') => ({
  nearLatitude: z
    .number()
    .min(-90)
    .max(90)
    .optional()
    .nullable()
    .describe(
      `Latitude of the center of a circle: only results with a location inside it${note}. Use with nearLongitude.`
    ),
  nearLongitude: z
    .number()
    .min(-180)
    .max(180)
    .optional()
    .nullable()
    .describe('Longitude of the center of the circle. Use with nearLatitude.'),
  radiusKm: z
    .number()
    .positive()
    .optional()
    .nullable()
    .describe(
      'Radius of the circle in kilometres (default: 10). Ignored without nearLatitude/nearLongitude.'
    ),
})

type SearchOptionsArgs = {
  sortBy?: string | null
  inMyGroups?: boolean | null
  lifeStatus?: string | null
  languages?: string[] | null
  createdAfter?: string | null
  createdBefore?: string | null
  updatedAfter?: string | null
  updatedBefore?: string | null
  nearLatitude?: number | null
  nearLongitude?: number | null
  radiusKm?: number | null
}

/**
 * Query parameters of the search options, without the unset ones.
 * The shared QueryFilterSearch model doesn't declare them (yet), hence the cast.
 */
const searchOptionsQuery = ({
  sortBy,
  inMyGroups,
  lifeStatus,
  languages,
  createdAfter,
  createdBefore,
  updatedAfter,
  updatedBefore,
  nearLatitude,
  nearLongitude,
  radiusKm,
}: SearchOptionsArgs) => {
  const hasNear = nearLatitude != null && nearLongitude != null
  return omitBy(
    {
      sort_by: sortBy,
      in_my_groups: inMyGroups || null,
      life_status: lifeStatus,
      languages: languages?.length ? languages : null,
      created_after: createdAfter,
      created_before: createdBefore,
      last_update_after: updatedAfter,
      last_update_before: updatedBefore,
      near: hasNear ? `${nearLatitude},${nearLongitude}` : null,
      radius: hasNear ? radiusKm : null,
    },
    (value) => value == null
  ) as QueryFilterSearch
}

export async function getAllTags(tagsId: number[], ctx: ServerContext): Promise<number[]> {
  const opts = mcpOptions(ctx) as Config
  if (!tagsId?.length) return []
  return await getAllTagsById(tagsId, opts)
    .then((results) => results.results.map((tag) => tag.id))
    .catch((error) => {
      console.error('Error fetching tags:', error)
      return []
    })
}

export default (server: McpServer) => {
  // Add an search tool
  server.registerTool(
    'search',
    {
      title: 'Search Tool',
      description: `Search on the platform for projects, people profile (user) and groups (of users) related to a query. Use search-projects, search-people or search-groups for type-specific filters. ${sorbobotIsEnabled ? SORBOBOT_EXTRA : ''}`,
      inputSchema: z.object({
        queryTerms: QUERY_TERMS_INPUT,
        sortBy: sortByInput(
          SORTS_PROJECTS,
          'views, follows and popularity only rank projects (and people for popularity): the other results are listed after them.'
        ),
        inMyGroups: IN_MY_GROUPS_INPUT,
        lifeStatus: LIFE_STATUS_INPUT.describe(
          'Only projects with this life status (people and groups are not filtered)'
        ),
        languages: LANGUAGES_INPUT,
        ...dateRangeInputs(LAST_LOGIN_NOTE),
        ...geoInputs(' (people are not filtered: they have no location)'),
      }),
    },
    resultFromTool(({ queryTerms, ...options }, ctx) => {
      const opts = mcpOptions(ctx)
      return searchAll(orgCode, queryTerms ?? '', {
        ...opts,
        query: {
          limit: 12,
          ...searchOptionsQuery(options),
        },
      }).then((page) =>
        page.results.map((item) => {
          switch (item.type) {
            case 'people_group':
              return mapPeopleGroupPreview(item.people_group)
            case 'user':
              return mapUserPreview(item.user)
            case 'project':
              return mapProjectPreview(item.project)
          }
        })
      )
    })
  )

  // Add an projects search tool
  server.registerTool(
    'search-projects',
    {
      title: 'Search Projects Tool',
      description: `Search on the platform only for projects related to a query. ${sorbobotIsEnabled ? SORBOBOT_EXTRA : ''}`,
      inputSchema: z.object({
        queryTerms: QUERY_TERMS_INPUT,
        tags: z.array(z.number()).optional().describe('List of tags to filter by'),
        sdgs: z.array(z.number()).optional().describe('List of SDGs id to filter by'),
        members: z.array(z.string()).optional().describe('List of members id to filter by'),
        sortBy: sortByInput(SORTS_PROJECTS),
        inMyGroups: IN_MY_GROUPS_INPUT,
        lifeStatus: LIFE_STATUS_INPUT,
        languages: LANGUAGES_INPUT,
        ...dateRangeInputs(),
        ...geoInputs(),
      }),
    },
    resultFromTool(({ queryTerms, tags, sdgs, members, ...options }, ctx) => {
      return getAllTags(tags, ctx)
        .then((tagsId) => {
          const opts = mcpOptions(ctx)
          return searchProjects(orgCode, queryTerms ?? '', {
            ...opts,
            query: {
              limit: 12,
              tags: tagsId || [],
              sdgs: sdgs || [],
              ...(members?.length ? { members } : {}),
              ...searchOptionsQuery(options),
            } as QueryFilterSearch,
          })
        })
        .then((page) => page.results.map((item) => mapProjectPreview(item.project)))
    })
  )

  // Add an projects search tool
  server.registerTool(
    'search-people',
    {
      title: 'Search People or user or members Tool',
      description: `Search on the platform only for people/users/members/owners related to a query. ${sorbobotIsEnabled ? SORBOBOT_EXTRA : ''}`,
      inputSchema: z.object({
        queryTerms: QUERY_TERMS_INPUT,
        skills: z.array(z.number()).optional().describe('List of skills to filter by'),
        sdgs: z.array(z.number()).optional().describe('List of SDGs id to filter by'),
        categories: z.array(z.string()).optional().describe('List of categories to filter by'),
        sortBy: sortByInput(SORTS_PEOPLE, 'updated_at is the last login date of the person.'),
        inMyGroups: IN_MY_GROUPS_INPUT,
        languages: LANGUAGES_INPUT,
        ...dateRangeInputs(LAST_LOGIN_NOTE),
      }),
    },
    resultFromTool(({ queryTerms, skills, sdgs, ...args }, ctx) => {
      const {
        sortBy,
        inMyGroups,
        languages,
        createdAfter,
        createdBefore,
        updatedAfter,
        updatedBefore,
      } = args
      return getAllTags(skills, ctx)
        .then((tagsId) => {
          const opts = mcpOptions(ctx)
          return searchUser(orgCode, queryTerms ?? '', {
            ...opts,
            query: {
              limit: 12,
              skills: tagsId || [],
              sdgs: sdgs || [],
              ...searchOptionsQuery({
                sortBy,
                inMyGroups,
                languages,
                createdAfter,
                createdBefore,
                updatedAfter,
                updatedBefore,
              }),
            },
          })
        })
        .then((page) => page.results.map((item) => mapUserPreview(item.user)))
    })
  )

  // Add a groups search tool
  server.registerTool(
    'search-groups',
    {
      title: 'Search Groups Tool',
      description: `Search on the platform only for groups (of people: teams, labs, communities...) related to a query. ${sorbobotIsEnabled ? SORBOBOT_EXTRA : ''}`,
      inputSchema: z.object({
        queryTerms: QUERY_TERMS_INPUT,
        sdgs: z.array(z.number()).optional().describe('List of SDGs id to filter by'),
        sortBy: sortByInput(SORTS_GROUPS),
        inMyGroups: IN_MY_GROUPS_INPUT.describe(
          'Only the groups the current user is a member of. Needs a logged-in user, ignored otherwise.'
        ),
        ...dateRangeInputs(),
        ...geoInputs(),
      }),
    },
    resultFromTool(({ queryTerms, sdgs, ...options }, ctx) => {
      const opts = mcpOptions(ctx)
      return searchGroups(orgCode, queryTerms ?? '', {
        ...opts,
        query: {
          limit: 12,
          sdgs: sdgs || [],
          ...searchOptionsQuery(options),
        },
      }).then((page) => page.results.map((item) => mapPeopleGroupPreview(item.people_group)))
    })
  )
}
