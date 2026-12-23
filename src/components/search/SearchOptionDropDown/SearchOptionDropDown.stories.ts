import SearchOptionDropDown from './SearchOptionDropDown.vue'
import { emitsArgs, vModelRender } from '~~/.storybook/utils'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import BadgeItem from '~/components/base/BadgeItem.vue'
import { userEvent } from 'storybook/test'

const open: Story['play'] = async ({ canvasElement }) => {
  await userEvent.click(canvasElement.querySelector('.drop-down-toggle') as HTMLElement)
}

/**
 * Section picker of the search bar (all / projects / groups / people),
 * bound with `v-model:selected-section`.
 */
const meta = {
  title: 'Search/SearchOptionDropDown/SearchOptionDropDown',
  component: SearchOptionDropDown,
  render: vModelRender(SearchOptionDropDown, 'selectedSection'),
  args: {
    selectedSection: 'all',
    hasSeparator: false,
    isLoading: false,
    ...emitsArgs('update:selectedSection'),
  },
  argTypes: {
    selectedSection: { control: 'select', options: ['all', 'project', 'people_group', 'user'] },
  },
  // leave room for the opened menu
  decorators: [() => ({ template: '<div style="min-height: 260px"><story /></div>' })],
} satisfies Meta<typeof SearchOptionDropDown>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const ProjectsSelected: Story = {
  args: { selectedSection: 'project' },
}

/** Menu opened (via a play function); the current section is highlighted. */
export const Opened: Story = {
  args: { selectedSection: 'user' },
  play: open,
}

export const OpenedWithSeparator: Story = {
  args: { hasSeparator: true },
  play: open,
}

/** `isLoading` replaces the menu items with a loader. */
export const Loading: Story = {
  args: { isLoading: true },
  play: open,
}

/** The `badge` slot is shown before the section icon. */
export const WithBadge: Story = {
  render: (args) => ({
    components: { SearchOptionDropDown, BadgeItem },
    setup: () => ({ args }),
    template: `
      <SearchOptionDropDown v-bind="args">
        <template #badge><BadgeItem label="3" size="small" colors="primary-dark" /></template>
      </SearchOptionDropDown>`,
  }),
}
