import { expect, userEvent, waitFor, within } from 'storybook/test'
import { withProjectCategories } from '~~/.storybook/mocks/stores'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import type SearchOptions from './SearchOptions.vue'
import { emitsArgs } from '~~/.storybook/utils'
import type { ConcreteComponent } from 'vue'
import SearchBlock from './SearchBlock.vue'

// SearchBlock declares no props: every attribute is forwarded to SearchOptions
type StoryArgs = InstanceType<typeof SearchOptions>['$props'] & {
  // emits named `onQuery` / `onSearch`: their listeners are `onOnQuery` / `onOnSearch`
  onOnQuery?: (query: unknown) => void
  onOnSearch?: (search: string) => void
}

/**
 * SearchOptions (search input + filter buttons) in the highlighted box used by
 * the search, people, groups and categories pages.
 */
const meta: Meta<StoryArgs> = {
  title: 'Search/SearchOptions/SearchBlock',
  component: SearchBlock as unknown as ConcreteComponent<StoryArgs>,
  decorators: [withProjectCategories()],
  args: { ...emitsArgs('onQuery', 'onSearch') },
}

export default meta
type Story = StoryObj<StoryArgs>

/** As on the search page: filters for every section, with a section filter. */
export const Default: Story = {
  args: { showSectionFilter: true },
}

/** As on the people page (`section="user"`): skills filter instead of categories. */
export const PeopleSection: Story = {
  args: { section: 'user' },
}

/** As on the categories page (`section="project"`). */
export const ProjectSection: Story = {
  args: { section: 'project' },
}

/** Typing in the input emits `onSearch` (debounced). */
export const Searching: Story = {
  play: async ({ args, canvasElement }) => {
    await userEvent.type(within(canvasElement).getByRole('searchbox'), 'solar')
    await waitFor(() => expect(args.onOnSearch).toHaveBeenCalledWith('solar'))
  },
}
