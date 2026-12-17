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

// ---- research filters (CRISalid researchers and structures) ----
// keep in sync with ResearcherRelatedFilter / StructureRelatedFilter
// (projects-backend services/crisalid/filters.py)

// prettier-ignore
const POSITION_CODES = [
  'PR', 'DIR', 'Phys', 'Astro', 'PUPH', 'PR_AutMin', 'ATER', 'MCF', 'Phys_adj', 'Astro_adj',
  'MCUPH', 'MC_AutMin', 'PREM', 'MCFEM', 'CCA', 'AHU', 'PHU', 'ECC', 'PAST', 'Autre_EC', 'ChPJ',
  'DR', 'CR', 'CBIB', 'CPAT', 'DREM', 'CJC', 'C_contractuel', 'Post-doc', 'Invité', 'Docteur',
  'Autre_Ch', 'PRAG', 'PCAP', 'IR', 'IE', 'AI', 'TECH', 'AJT', 'BIB', 'BIBAS', 'ASBIB', 'MABIB',
  'PH', 'AJH', 'ASPM', 'SEC', 'TEC', 'INF', 'SF', 'ARC', 'CS', 'Igh', 'CP', 'PATP', 'CDD',
  'CDDA', 'CDDB', 'CDDC', 'Autre_AP', 'Stag',
] as const

// the most frequent positions, the others are listed by the position-codes tool
const COMMON_POSITION_CODES = [
  'PR = professor',
  'MCF = associate professor',
  'DR = research director',
  'CR = research scientist',
  'PREM = professor emeritus',
  'ATER = temporary teaching and research assistant',
  'ECC = contract lecturer-researcher',
  'CJC = young researcher contract',
  'ChPJ = junior professor chair',
  'Post-doc = postdoctoral researcher',
  'C_contractuel = contract researcher',
  'IR = research engineer',
  'IE = study engineer',
  'AI = assistant engineer',
  'TECH = research technician',
  'Stag = intern',
].join(', ')

const DOCUMENT_TYPES = [
  'Document',
  'ScholarlyPublication',
  'Article',
  'JournalArticle',
  'ConferenceArticle',
  'ConferenceAbstract',
  'Preface',
  'Comment',
  'BookChapter',
  'Book',
  'Monograph',
  'Proceedings',
  'BookOfChapters',
  'Presentation',
  'UNKNOWN',
] as const

const STRUCTURE_GENERIC_TYPES = [
  'institution',
  'institution_subdivision',
  'doctoral_school',
  'unit',
  'unit_subdivision',
  'team',
] as const

const STRUCTURE_MISSIONS = [
  'research',
  'scientific_services',
  'administrative_services',
  'teaching',
] as const

const STRUCTURE_IDS_NOTE =
  'structure ids, NOT group ids: the "structure.id" of a people group payload or the "id" of a structure-list result'

const researcherInputs = {
  isResearcher: N.boolean().describe(
    'true: only people with a researcher profile (publications, affiliations...), false: only the others'
  ),
  researchStructures: N.array(z.number()).describe(
    `Only researchers currently affiliated with one of these structures (${STRUCTURE_IDS_NOTE})`
  ),
  includeSubStructures: N.boolean().describe(
    'With researchStructures: also include the researchers of their sub-structures (teams of a lab...)'
  ),
  positionCodes: N.array(z.enum(POSITION_CODES)).describe(
    `Only researchers with one of these current positions (HCERES codes). Common codes: ${COMMON_POSITION_CODES}. For the meaning of the other codes, call the position-codes tool.`
  ),
  relationTypes: N.array(z.enum(['membership', 'employment'])).describe(
    'Only researchers with this kind of current affiliation. Applies to the same affiliation as researchStructures and positionCodes.'
  ),
  researchDomains: N.array(z.number()).describe('Research domain tag ids of the researchers'),
  minDomainLevel: z
    .number()
    .min(0)
    .max(100)
    .optional()
    .nullable()
    .describe(
      'Minimum level (0-100) of the research domains (with researchDomains, or any domain)'
    ),
  hIndexMin: N.number().describe('Minimum h-index'),
  hIndexMax: N.number().describe('Maximum h-index'),
  i10IndexMin: N.number().describe('Minimum i10-index'),
  i10IndexMax: N.number().describe('Maximum i10-index'),
  hasPublications: N.boolean().describe(
    'Only researchers with (true) or without (false) publications'
  ),
  documentTypes: N.array(z.enum(DOCUMENT_TYPES)).describe(
    'Only researchers who published documents of these types'
  ),
  publishedAfter: dateInput('Only researchers with a document published on or after this date'),
  publishedBefore: dateInput('Only researchers with a document published on or before this date'),
  hasPatents: N.boolean().describe('Only researchers with (true) or without (false) patents'),
  hasAwards: N.boolean().describe('Only researchers with (true) or without (false) awards'),
  hasFundings: N.boolean().describe('Only researchers with (true) or without (false) fundings'),
  hasTeachings: N.boolean().describe('Only researchers with (true) or without (false) teachings'),
}

const structureInputs = {
  isStructure: N.boolean().describe(
    'true: only groups that are research structures (labs, teams, institutions...), false: only regular groups'
  ),
  structureTypes: N.array(z.enum(STRUCTURE_GENERIC_TYPES)).describe(
    'Only research structures of these types'
  ),
  structureMissions: N.array(z.enum(STRUCTURE_MISSIONS)).describe(
    'Only research structures with these main missions'
  ),
  structureNationalTypes: N.array(z.string()).describe(
    'Only research structures with these national types (e.g. "UMR", "FAC", "ED")'
  ),
  structureExternal: N.boolean().describe(
    'true: only structures external to the organization, false: only internal ones'
  ),
  structureDomains: N.array(z.number()).describe('Research domain tag ids of the structures'),
  structureParent: N.array(z.number()).describe(
    `Only the structures below these ones, at any depth (${STRUCTURE_IDS_NOTE})`
  ),
  structureSupervisedBy: N.array(z.number()).describe(
    `Only the structures currently supervised by these ones (${STRUCTURE_IDS_NOTE})`
  ),
}

type ResearcherArgs = {
  [K in keyof typeof researcherInputs]?: z.infer<(typeof researcherInputs)[K]>
}
type StructureArgs = {
  [K in keyof typeof structureInputs]?: z.infer<(typeof structureInputs)[K]>
}

// lists are comma separated in the backend filters
const csv = (values?: readonly (string | number)[] | null) =>
  values?.length ? values.join(',') : null

const withoutEmpty = (query: Record<string, unknown>) =>
  omitBy(query, (value) => value == null) as QueryFilterSearch

const researcherQuery = (args: ResearcherArgs) =>
  withoutEmpty({
    is_researcher: args.isResearcher,
    [args.includeSubStructures ? 'research_structures_tree' : 'research_structures']: csv(
      args.researchStructures
    ),
    position_code: csv(args.positionCodes),
    relation_type: csv(args.relationTypes),
    research_domains: csv(args.researchDomains),
    min_domain_level: args.minDomainLevel,
    h_index_min: args.hIndexMin,
    h_index_max: args.hIndexMax,
    i10_index_min: args.i10IndexMin,
    i10_index_max: args.i10IndexMax,
    has_publications: args.hasPublications,
    document_types: csv(args.documentTypes),
    published_after: args.publishedAfter,
    published_before: args.publishedBefore,
    has_patents: args.hasPatents,
    has_awards: args.hasAwards,
    has_fundings: args.hasFundings,
    has_teachings: args.hasTeachings,
  })

const structureQuery = (args: StructureArgs) =>
  withoutEmpty({
    is_structure: args.isStructure,
    structure_generic_type: csv(args.structureTypes),
    structure_main_mission: csv(args.structureMissions),
    structure_national_type: csv(args.structureNationalTypes),
    structure_external: args.structureExternal,
    structure_domains: csv(args.structureDomains),
    structure_parent: csv(args.structureParent),
    structure_supervised_by: csv(args.structureSupervisedBy),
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
        ...researcherInputs,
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
        ...researcherArgs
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
              ...researcherQuery(researcherArgs),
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
        ...structureInputs,
      }),
    },
    resultFromTool(({ queryTerms, sdgs, ...args }, ctx) => {
      const {
        isStructure,
        structureTypes,
        structureMissions,
        structureNationalTypes,
        structureExternal,
        structureDomains,
        structureParent,
        structureSupervisedBy,
        ...options
      } = args
      const opts = mcpOptions(ctx)
      return searchGroups(orgCode, queryTerms ?? '', {
        ...opts,
        query: {
          limit: 12,
          sdgs: sdgs || [],
          ...searchOptionsQuery(options),
          ...structureQuery({
            isStructure,
            structureTypes,
            structureMissions,
            structureNationalTypes,
            structureExternal,
            structureDomains,
            structureParent,
            structureSupervisedBy,
          }),
        },
      }).then((page) => page.results.map((item) => mapPeopleGroupPreview(item.people_group)))
    })
  )
}
