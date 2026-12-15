import type { QueryFilterSearch } from 'shared-projects-frontend/models'
import { withProjectCategories } from '~~/.storybook/mocks/stores'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import { emitsArgs } from '~~/.storybook/utils'
import SearchOptions from './SearchOptions.vue'

/**
 * Search input + filter buttons (SearchFilters). The query is built by
 * `useSearchV2` from `defaultQuery`, merged with the current route query, and
 * written back to the route; every change is emitted with `onQuery` / `onSearch`.
 * Filters given as ids in `defaultQuery` are resolved with the mocked
 * `getProjectCategory` / `getAllTagsById`.
 */
const meta = {
  title: 'Search/SearchOptions/SearchOptions',
  component: SearchOptions,
  args: {
    showSectionFilter: false,
    filterBlackList: [],
    ...emitsArgs('onQuery', 'onSearch'),
  },
  argTypes: {
    section: { control: 'select', options: [null, 'all', 'project', 'people_group', 'user'] },
  },
} satisfies Meta<typeof SearchOptions>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** With the section (all / projects / groups / people) filter button. */
export const WithSectionFilter: Story = {
  args: { showSectionFilter: true },
}

/** Section preselected: the query is restricted to `types: ['project']`. */
export const ProjectSection: Story = {
  args: { showSectionFilter: true, section: 'project' },
}

/** Filters preselected: tags, SDGs, languages and categories show as active filter buttons. */
export const WithActiveFilters: Story = {
  decorators: [withProjectCategories()],
  args: {
    showSectionFilter: true,
    defaultQuery: {
      search: 'solar',
      tags: [101, 107],
      skills: [201],
      sdgs: [7, 13],
      languages: ['fr'],
      categories: [10],
    } as QueryFilterSearch,
  },
}

/** Black-listed filters stay active in the query but have no button (e.g. categories on a category page). */
export const WithBlackList: Story = {
  decorators: [withProjectCategories()],
  args: {
    defaultQuery: { categories: [10] },
    filterBlackList: ['categories', 'sdgs'],
  },
}
