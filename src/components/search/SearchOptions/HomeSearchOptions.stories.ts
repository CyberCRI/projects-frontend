import { expect, userEvent, waitFor, within } from 'storybook/test'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import HomeSearchOptions from './HomeSearchOptions.vue'
import { emitsArgs } from '~~/.storybook/utils'

/**
 * Search bar of the home page: section dropdown, query input and search
 * button. Emits `search` with `{ search, types }` on click or Enter.
 */
const meta = {
  title: 'Search/SearchOptions/HomeSearchOptions',
  component: HomeSearchOptions,
  args: { ...emitsArgs('search') },
  // leave room for the section dropdown
  decorators: [() => ({ template: '<div style="min-height: 260px"><story /></div>' })],
} satisfies Meta<typeof HomeSearchOptions>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** Type a query, pick the "projects" section and search (via a play function). */
export const Searching: Story = {
  play: async ({ args, canvasElement }) => {
    // the app uses `data-test`, not Testing Library's `data-testid`
    const get = (selector: string) => canvasElement.querySelector(selector) as HTMLElement
    await userEvent.type(within(canvasElement).getByRole('searchbox'), 'solar')
    await userEvent.click(get('[data-test="drop-down-menu"]'))
    await userEvent.click(get('[data-test="project-section-button"] button'))
    await userEvent.click(get('[data-test="search-input-button"]'))
    await waitFor(() =>
      expect(args.onSearch).toHaveBeenCalledWith({ search: 'solar', types: 'project' })
    )
  },
}
