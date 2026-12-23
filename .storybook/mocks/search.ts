/**
 * Fixtures for the search / filters / recommendations components, and the
 * default implementations of the `shared-projects-frontend/apis` functions
 * they call (the module is spied in preview.ts with `sb.mock`).
 *
 * Defaults are installed for every story by `installApiMockDefaults()`
 * (mocks/api.ts). Override them per story:
 *
 *   import { mocked } from 'storybook/test'
 *   import { getOrgClassificationTags } from 'shared-projects-frontend/apis'
 *   beforeEach: () => { mocked(getOrgClassificationTags).mockResolvedValue(paginated([])) }
 *
 * Every value is deterministic (no faker, no random).
 */
import {
  clientAPI,
  deleteFollow,
  getAllOrgClassifications,
  getAllProjectCategories,
  getAllTagsById,
  getFeaturedProjects,
  getOrgClassificationTags,
  getProjectCategory,
  getRandomProjectsRecommendationsForUser,
  getRandomUsersRecommendationsForUser,
  getRootProjectCategory,
  postFollow,
  searchAll,
  searchGroups,
  searchProjects,
  searchUser,
} from 'shared-projects-frontend/apis'
import type {
  PeopleGroupModel,
  QueryFilterSearch,
  ProjectCategoryModel,
  ProjectModel,
  SearchResultAll,
  SkillModel,
  TagClassificationModel,
  TagModel,
  UserModel,
} from 'shared-projects-frontend/models'
import { translateProject, translateUser } from 'shared-projects-frontend/translate'
import { categorySkeleton } from '~/skeletons/category.skeletons'
import { projectSkeleton } from '~/skeletons/project.skeletons'
import { groupSkeleton } from '~/skeletons/group.skeletons'
import { imageFixture, userFixture } from './fixtures'
import { mocked } from 'storybook/test'

// ---------------------------------------------------------------------------
// pagination
// ---------------------------------------------------------------------------

export const PAGE_SIZE = 10
const PAGE_URL = '/storybook-mock/'

/**
 * Paginated API result. `next`/`previous`/`first`/`last` are fake URLs that
 * the mocked `clientAPI` understands (PaginationButtons calls it with them).
 */
export function paginated<T>(all: T[], page = 1, resource = 'items', pageSize = PAGE_SIZE) {
  const total = Math.max(1, Math.ceil(all.length / pageSize))
  const url = (p: number) => `${PAGE_URL}${resource}?page=${p}`
  return {
    count: all.length,
    current_page: page,
    total_page: total,
    first: url(1),
    last: url(total),
    previous: page > 1 ? url(page - 1) : null,
    next: page < total ? url(page + 1) : null,
    results: all.slice((page - 1) * pageSize, page * pageSize),
  }
}

// ---------------------------------------------------------------------------
// tags & classifications
// ---------------------------------------------------------------------------

export function tagFixture(id: number, title: string, overrides: Partial<TagModel> = {}): TagModel {
  return {
    id,
    title,
    title_en: title,
    title_fr: title,
    description: `${title}: description of the tag.`,
    description_en: `${title}: description of the tag.`,
    description_fr: `${title} : description du tag.`,
    type: 'Custom',
    ...overrides,
  } as TagModel
}

const PROJECT_TAG_TITLES = [
  'Climate',
  'Education',
  'Health',
  'Open science',
  'Biodiversity',
  'Citizen science',
  'Energy',
  'Food',
]

const SKILL_TAG_TITLES = [
  'Python',
  'Data analysis',
  'Project management',
  'Public speaking',
  'Graphic design',
  'Machine learning',
  'Teaching',
  'Writing',
  'Statistics',
  'Web development',
  'Facilitation',
  'Fundraising',
  'Photography',
  'Video editing',
  'Translation',
  'Mentoring',
  'Research',
  'Community management',
  'Electronics',
  '3D printing',
  'Cartography',
  'Biology',
  'Chemistry',
  'Mathematics',
]

/** 8 tags of the "Organization tags" classification (≤ 20: shown as suggestions). */
export const projectTagsFixture: TagModel[] = PROJECT_TAG_TITLES.map((t, i) =>
  tagFixture(101 + i, t)
)

/** 24 tags of the "Skills" classification (> 20: the editors show a search input instead). */
export const skillTagsFixture: TagModel[] = SKILL_TAG_TITLES.map((t, i) =>
  tagFixture(201 + i, t, { type: 'ESCO' })
)

export const allTagsFixture = [...projectTagsFixture, ...skillTagsFixture]

export const classificationsFixture = [
  {
    id: 1,
    type: 'Custom',
    title: 'Organization tags',
    slug: 'organization-tags',
    description: 'Tags defined by the organization.',
    is_public: true,
    is_enabled_for_projects: true,
    is_enabled_for_skills: false,
    tags: [],
  },
  {
    id: 2,
    type: 'ESCO',
    title: 'Skills',
    slug: 'skills',
    description: 'European skills classification.',
    is_public: true,
    is_enabled_for_projects: true,
    is_enabled_for_skills: true,
    tags: [],
  },
] as unknown as TagClassificationModel[]

function tagsOfClassification(classificationId: unknown): TagModel[] {
  if (classificationId === 1) return projectTagsFixture
  if (classificationId === 2 || classificationId === 'enabled-for-skills') return skillTagsFixture
  return allTagsFixture
}

function filterTags(tags: TagModel[], search?: string) {
  const s = (search ?? '').trim().toLowerCase()
  return s ? tags.filter((t) => t.title.toLowerCase().includes(s)) : tags
}

/** A user skill (SkillModel) built on a tag. */
export function skillFixture(tag: TagModel, overrides: Partial<SkillModel> = {}): SkillModel {
  return {
    id: tag.id,
    tag,
    level: 3,
    level_to_reach: 4,
    category: '',
    type: 'skill',
    can_mentor: false,
    needs_mentor: false,
    comment: '',
    ...overrides,
  } as SkillModel
}

// ---------------------------------------------------------------------------
// categories
// ---------------------------------------------------------------------------

function category(id: number, name: string, overrides: Partial<ProjectCategoryModel> = {}) {
  return categorySkeleton({
    id,
    name,
    slug: name.toLowerCase().replace(/\s+/g, '-'),
    description: `Projects about ${name.toLowerCase()}.`,
    background_color: '#1d727c',
    foreground_color: '#ffffff',
    ...overrides,
  }) as ProjectCategoryModel
}

// `hierarchy` lists the ancestors (plain objects, no cycle: the store JSON-clones categories);
// categories with an empty hierarchy are roots for useProjectCategories().hierarchy
const environmentAncestor = { id: 10, name: 'Environment', slug: 'environment' }

export const childCategoriesFixture: ProjectCategoryModel[] = [
  category(11, 'Renewable energy', { parent: 10, hierarchy: [environmentAncestor] } as never),
  category(12, 'Sustainable food', { parent: 10, hierarchy: [environmentAncestor] } as never),
]

export const categoriesFixture: ProjectCategoryModel[] = [
  category(10, 'Environment', { children: childCategoriesFixture } as never),
  category(20, 'Education', { background_color: '#ce5534' }),
  category(30, 'Health', { background_color: '#5b7bd5' }),
]

export const allCategoriesFixture = [...categoriesFixture, ...childCategoriesFixture]

export const rootCategoryFixture = category(1, 'Root', {
  is_root: true,
  children: categoriesFixture,
} as never)

// ---------------------------------------------------------------------------
// projects, users, groups
// ---------------------------------------------------------------------------

const PROJECT_TITLES = [
  'Urban beekeeping',
  'Low-tech water filter',
  'Open data for schools',
  'Community solar panels',
  'Coastal clean-up',
  'Seed library',
]

export function projectFixture(id = 1, overrides: Partial<ProjectModel> = {}): ProjectModel {
  const title = PROJECT_TITLES[(id - 1) % PROJECT_TITLES.length]
  return projectSkeleton({
    id: `project-${id}` as never,
    slug: title.toLowerCase().replace(/\s+/g, '-'),
    title,
    purpose: `${title}: a project that brings people together around a shared goal.`,
    description: `<p>${title}: a project that brings people together around a shared goal.</p>`,
    header_image: imageFixture(id, { name: `project-${id}.svg` }),
    language: 'en',
    tags: projectTagsFixture.slice(0, 3),
    sdgs: [3, 13],
    created_at: '2026-03-14T09:30:00Z',
    updated_at: '2026-03-21T17:00:00Z',
    ...overrides,
  })
}

export const projectsFixture = (count = 4) =>
  Array.from({ length: count }, (_, i) => projectFixture(i + 1))

/** Projects as components receive them (with `$t`, see useAutoTranslate). */
export const translatedProjectsFixture = (count = 4) =>
  projectsFixture(count).map((p) => translateProject(p, 'en'))

const USERS = [
  ['Ada', 'Lovelace', 'Mathematician'],
  ['Alan', 'Turing', 'Computer scientist'],
  ['Grace', 'Hopper', 'Programmer'],
  ['Katherine', 'Johnson', 'Physicist'],
] as const

export function searchUserFixture(index = 0, overrides: Partial<UserModel> = {}): UserModel {
  const [given_name, family_name, job] = USERS[index % USERS.length]
  const id = 42 + index
  return userFixture({
    id,
    slug: `${given_name}-${family_name}`.toLowerCase(),
    given_name,
    family_name,
    job,
    profile_picture: imageFixture(id, { name: `${given_name}.png` }),
    skills: skillTagsFixture.slice(index, index + 2 + index).map((t) => skillFixture(t)),
    ...overrides,
  } as Partial<UserModel>)
}

export const usersFixture = (count = 3) =>
  Array.from({ length: count }, (_, i) => searchUserFixture(i))

export const translatedUsersFixture = (count = 3) =>
  usersFixture(count).map((u) => translateUser(u, 'en'))

export function groupFixture(id = 1, overrides: Partial<PeopleGroupModel> = {}): PeopleGroupModel {
  return groupSkeleton({
    id: 300 + id,
    slug: `group-${id}`,
    name: ['Makers club', 'Research lab', 'Student association'][(id - 1) % 3],
    short_description: 'A group of people working together.',
    header_image: imageFixture(id + 2, { name: `group-${id}.svg` }),
    ...overrides,
  })
}

/** Mixed results of the global search (`searchAll`). */
export function searchResultsFixture(): SearchResultAll[] {
  const base = {
    last_update: '2026-03-21T17:00:00Z',
    people_group: null,
    project: null,
    user: null,
  }
  return [
    { ...base, id: 1, type: 'project', project: projectFixture(1) },
    { ...base, id: 2, type: 'user', user: searchUserFixture(0) },
    { ...base, id: 3, type: 'people_group', people_group: groupFixture(1) },
    { ...base, id: 4, type: 'project', project: projectFixture(2) },
    { ...base, id: 5, type: 'user', user: searchUserFixture(1) },
    { ...base, id: 6, type: 'project', project: projectFixture(3) },
  ] as SearchResultAll[]
}

// ---------------------------------------------------------------------------
// API defaults
// ---------------------------------------------------------------------------

export function installSearchApiMockDefaults() {
  mocked(getAllOrgClassifications).mockImplementation(
    async () => paginated(classificationsFixture, 1, 'classifications', 100) as never
  )
  mocked(getOrgClassificationTags).mockImplementation(
    async (_org, classificationId, config) =>
      paginated(
        filterTags(
          tagsOfClassification(classificationId),
          (config?.query as { search?: string })?.search
        ),
        1,
        `tags-${classificationId}`
      ) as never
  )
  mocked(getAllTagsById).mockImplementation(
    async (ids) =>
      paginated(
        allTagsFixture.filter((t) => ids.includes(t.id)),
        1,
        'tags',
        100
      ) as never
  )
  // follows the fake `next`/`previous` URLs produced by `paginated()`; refuses anything else
  mocked(clientAPI).mockImplementation(async (url: string) => {
    const match = url.match(/^\/storybook-mock\/tags-([\w-]+)\?page=(\d+)$/)
    if (!match) throw new Error(`clientAPI(${url}) is not mocked in Storybook`)
    const id = /^\d+$/.test(match[1]) ? Number(match[1]) : match[1]
    return paginated(tagsOfClassification(id), Number(match[2]), `tags-${match[1]}`) as never
  })

  mocked(getProjectCategory).mockImplementation(
    async (_org, id) =>
      (allCategoriesFixture.find((c) => c.id === id) ?? categoriesFixture[0]) as never
  )
  mocked(getAllProjectCategories).mockImplementation(
    async () => paginated(allCategoriesFixture, 1, 'categories', 100) as never
  )
  mocked(getRootProjectCategory).mockImplementation(async () => rootCategoryFixture as never)

  mocked(getFeaturedProjects).mockImplementation(
    async () => paginated(projectsFixture(2), 1, 'featured') as never
  )
  mocked(getRandomProjectsRecommendationsForUser).mockImplementation(
    async () => [projectFixture(3), projectFixture(4)] as never
  )
  mocked(getRandomUsersRecommendationsForUser).mockImplementation(
    async () => usersFixture(3) as never
  )

  mockSearchResults(searchResultsFixture)

  // follow / unfollow buttons of project cards (logged-in stories)
  mocked(postFollow).mockResolvedValue({ id: 1 } as never)
  mocked(deleteFollow).mockResolvedValue(undefined as never)
}

/**
 * Mock `searchAll` / `searchProjects` / `searchUser` / `searchGroups` with `all()`,
 * honouring the `types`, `limit` and `offset` query params (12 per page by default).
 * Installed by default with `searchResultsFixture`; call it in a story `beforeEach`
 * with other results (e.g. `() => []` for an empty search).
 */
export function mockSearchResults(all: () => SearchResultAll[]) {
  const respond =
    (type?: SearchResultAll['type']) =>
    async (_org: unknown, _search: unknown, config?: { query?: unknown }) => {
      const query = (config?.query ?? {}) as QueryFilterSearch & { limit?: number; offset?: number }
      const types = type ? [type] : query.types?.length ? query.types : null
      const results = all().filter((r) => !types || types.includes(r.type))
      const limit = Number(query.limit) || 12
      const page = Math.floor((Number(query.offset) || 0) / limit) + 1
      return paginated(results, page, 'search', limit) as never
    }
  mocked(searchAll).mockImplementation(respond())
  mocked(searchProjects).mockImplementation(respond('project'))
  mocked(searchUser).mockImplementation(respond('user'))
  mocked(searchGroups).mockImplementation(respond('people_group'))
}
