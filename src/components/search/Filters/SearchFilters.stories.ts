import { categoriesFixture, projectTagsFixture, skillTagsFixture } from '~~/.storybook/mocks/search'
import { withOrganization, withProjectCategories } from '~~/.storybook/mocks/stores'
import type { QueryFilterSearch } from 'shared-projects-frontend/models'
import { emitsArgs, vModelRender } from '~~/.storybook/utils'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import { expect, waitFor } from 'storybook/test'
import SearchFilters from './SearchFilters.vue'

/** Ids as in the search URL: Climate & Education tags, SDG 13, French, Education category. */
const projectQuery: QueryFilterSearch = {
  tags: [projectTagsFixture[0].id, projectTagsFixture[1].id],
  sdgs: [13],
  languages: ['fr'],
  categories: [categoriesFixture[1].id],
}

/**
 * Filter buttons of the search page (and the drawer they open). The available filters
 * depend on `selectedSection` (v-model): tags & SDGs everywhere, languages & categories
 * for projects, skills for people. `query` holds ids: they are hydrated with
 * `getProjectCategory` / `getAllTagsById` to show their names on the buttons.
 */
const meta = {
  title: 'Search/Filters/SearchFilters',
  component: SearchFilters,
  render: vModelRender(SearchFilters, 'selectedSection'),
  decorators: [
    withProjectCategories(),
    withOrganization({
      default_projects_tags: projectTagsFixture.slice(0, 5),
      default_skills_tags: skillTagsFixture.slice(0, 6),
    }),
  ],
  args: {
    selectedSection: 'all',
    showSectionFilter: false,
    filterBlackList: [],
    ...emitsArgs('update:selectedFilters', 'update:selectedSection'),
  },
  argTypes: {
    selectedSection: { control: 'select', options: ['all', 'project', 'people_group', 'user'] },
  },
} satisfies Meta<typeof SearchFilters>

export default meta
type Story = StoryObj<typeof meta>

/** All sections: tags and SDGs filters. */
export const Default: Story = {}

/** With the section buttons (all / projects / groups / people): click one to switch. */
export const WithSectionFilter: Story = {
  args: { showSectionFilter: true },
}

/** Projects section: languages and categories filters are added. */
export const ProjectSection: Story = {
  args: { showSectionFilter: true, selectedSection: 'project' },
}

/** People section: skills filter is added. */
export const PeopleSection: Story = {
  args: { showSectionFilter: true, selectedSection: 'user' },
}

/** Active filters from the URL: a single value is shown on its button, several as a count. */
export const WithActiveFilters: Story = {
  args: { selectedSection: 'project', query: projectQuery },
}

export const WithActiveSkills: Story = {
  args: {
    selectedSection: 'user',
    query: { skills: [skillTagsFixture[0].id, skillTagsFixture[1].id, skillTagsFixture[2].id] },
  },
}

/** Filters set by the page (e.g. a category page) are hidden. */
export const WithFilterBlackList: Story = {
  args: {
    selectedSection: 'project',
    query: projectQuery,
    filterBlackList: ['categories', 'languages'],
  },
}

/** Clicks the tags button: the drawer opens with the selected tags. */
export const DrawerOpened: Story = {
  args: { query: { tags: [projectTagsFixture[0].id] } },
  parameters: { layout: 'fullscreen' },
  play: async ({ canvasElement }) => {
    const button = await waitFor(() => {
      const el = canvasElement.querySelector('.filter-button')
      expect(el?.textContent).toContain(projectTagsFixture[0].title)
      return el as HTMLElement
    })
    button.click()
    await waitFor(() =>
      expect(canvasElement.querySelector('[data-test="drawer-layout-container"]')).toBeTruthy()
    )
  },
}
