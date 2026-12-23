import {
  groupFixture,
  mockSearchResults,
  projectFixture,
  searchUserFixture,
} from '~~/.storybook/mocks/search'
import type { QueryFilterSearch, SearchResultAll } from 'shared-projects-frontend/models'
import type { AllSearchSections } from '~/components/search/Filters/useSectionFilters'
import { withConnectedUser } from '~~/.storybook/mocks/stores'
import { searchAll } from 'shared-projects-frontend/apis'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import GlobalSearchTab from './GlobalSearchTab.vue'
import type { ConcreteComponent } from 'vue'
import { mocked } from 'storybook/test'

// GlobalSearchTab declares no props: its attributes go to SearchResults
type StoryArgs = {
  search?: string
  query?: QueryFilterSearch
  mode?: AllSearchSections
}

/** 24 mixed results (8 projects, 8 people, 8 groups) for the pagination story. */
function manyResults(): SearchResultAll[] {
  const base = {
    last_update: '2026-03-21T17:00:00Z',
    people_group: null,
    project: null,
    user: null,
  }
  return Array.from({ length: 24 }, (_, i) => {
    const n = Math.floor(i / 3)
    switch (i % 3) {
      case 0:
        return { ...base, id: i + 1, type: 'project', project: projectFixture(n + 1) }
      case 1:
        return { ...base, id: i + 1, type: 'user', user: searchUserFixture(n, { id: 100 + n }) }
      default:
        return { ...base, id: i + 1, type: 'people_group', people_group: groupFixture(n + 1) }
    }
  }) as unknown as SearchResultAll[]
}

/**
 * Results of the global search (projects, groups and people cards, with a
 * card / list switch and pagination). Data comes from the mocked `searchAll`.
 */
const meta: Meta<StoryArgs> = {
  title: 'Search/GlobalSearchTab',
  component: GlobalSearchTab as unknown as ConcreteComponent<StoryArgs>,
  args: { search: '', query: {}, mode: 'all' },
  argTypes: {
    mode: { control: 'select', options: ['all', 'project', 'people_group', 'user'] },
  },
}

export default meta
type Story = StoryObj<StoryArgs>

/** Mixed results: projects, people and groups. */
export const Default: Story = {}

export const ProjectsOnly: Story = {
  args: { mode: 'project' },
}

export const PeopleOnly: Story = {
  args: { mode: 'user' },
}

export const GroupsOnly: Story = {
  args: { mode: 'people_group' },
}

/** Logged-in user: project cards show the follow button (follow / unfollow are mocked). */
export const LoggedIn: Story = {
  decorators: [withConnectedUser()],
}

/** 24 results, 6 per page. */
export const ManyPages: Story = {
  args: { query: { limit: 6 } as QueryFilterSearch },
  beforeEach() {
    mockSearchResults(manyResults)
  },
}

/** Request pending: card skeletons are shown. */
export const Loading: Story = {
  beforeEach() {
    mocked(searchAll).mockReturnValue(new Promise(() => {}) as never)
  },
}

export const Empty: Story = {
  beforeEach() {
    mockSearchResults(() => [])
  },
}
