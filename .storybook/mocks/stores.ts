/**
 * Pinia seeding helpers for stories.
 *
 * Each story gets a fresh Nuxt app (and therefore a fresh Pinia), so seeding
 * a store in a decorator only affects that story.
 *
 * Usage in a story file:
 *   decorators: [withConnectedUser()]
 *   decorators: [withStores(({ globals }) => (globals.hasUnsavedEdit = true))]
 */
import type {
  OrganizationOutput,
  ProjectCategoryModel,
  UserModel,
} from 'shared-projects-frontend/models'
import useProjectCategories from '~/stores/useProjectCategories'
import useOrganizationsStore from '~/stores/useOrganizations'
import type { Decorator } from '@storybook-vue/nuxt'
import useToasterStore from '~/stores/useToaster'
import { allCategoriesFixture } from './search'
import useUsersStore from '~/stores/useUsers'
import useGlobals from '~/stores/useGlobals'
import { userFixture } from './fixtures'

type Stores = {
  users: ReturnType<typeof useUsersStore>
  organizations: ReturnType<typeof useOrganizationsStore>
  globals: ReturnType<typeof useGlobals>
  toaster: ReturnType<typeof useToasterStore>
}

/** Generic decorator: run `seed` with the app stores before the story renders. */
export function withStores(seed: (stores: Stores) => void): Decorator {
  return (story) => ({
    components: { story },
    setup() {
      seed({
        users: useUsersStore(),
        organizations: useOrganizationsStore(),
        globals: useGlobals(),
        toaster: useToasterStore(),
      })
    },
    template: '<story />',
  })
}

/**
 * Simulate a logged-in user (isConnected === true).
 * Sets the store refs directly: no keycloak_id, so no API refresh is triggered.
 */
export function withConnectedUser(overrides: Partial<UserModel> = {}): Decorator {
  return withStores(({ users }) => {
    const user = userFixture(overrides)
    users.userFromToken = {
      given_name: user.given_name,
      family_name: user.family_name,
      roles: user.roles,
      permissions: user.permissions,
    }
    users.userFromApi = user
  })
}

/** Explicitly anonymous visitor (the default, useful for documentation). */
export function withAnonymousUser(): Decorator {
  return withStores(({ users }) => {
    users.userFromToken = null
    users.userFromApi = null
  })
}

export const DEFAULT_ORGANIZATION = {
  id: 1,
  code: 'STORYBOOK',
  name: 'Storybook organization',
  languages: ['en', 'fr'],
  auto_translate_content: false,
  enabled_projects_tag_classifications: [],
  enabled_skills_tag_classifications: [],
  terms_and_conditions: null,
  // spread by useTagSearch (tags / skills filter editors)
  default_projects_tags: [],
  default_skills_tags: [],
} as unknown as OrganizationOutput

/** Set the current organization (merged over DEFAULT_ORGANIZATION). */
export function withOrganization(overrides: Partial<OrganizationOutput> = {}): Decorator {
  return withStores(({ organizations }) => {
    organizations._current = { ...DEFAULT_ORGANIZATION, ...overrides }
  })
}

/**
 * Seed the project categories store (CategoriesFilterEditor, SearchFilters...).
 * Defaults to the categories of mocks/search.ts (3 roots, 2 children of "Environment").
 */
export function withProjectCategories(
  categories: ProjectCategoryModel[] = allCategoriesFixture
): Decorator {
  return (story) => ({
    components: { story },
    setup() {
      useProjectCategories()._all = categories as never
    },
    template: '<story />',
  })
}
