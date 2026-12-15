import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import { emitsArgs } from '~~/.storybook/utils'
import FilterButton from './FilterButton.vue'

/**
 * Button of the search filter bar. When selected, a close button emits
 * `clear-action`; when 2+ `names` are given, they are listed in a tooltip on hover
 * (truncated after 9).
 */
const meta = {
  title: 'Search/Filters/FilterButton',
  component: FilterButton,
  args: {
    label: 'Categories',
    isSelected: false,
    isHidden: false,
    isUnused: false,
    names: [],
    ...emitsArgs('main-action', 'clear-action'),
  },
  // leave room for the tooltip
  decorators: [() => ({ template: '<div style="min-height: 240px"><story /></div>' })],
} satisfies Meta<typeof FilterButton>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Selected: Story = {
  args: { label: 'Environment', isSelected: true },
}

/** Several values selected: hover to see them in a tooltip. */
export const SelectedWithNames: Story = {
  args: {
    label: 'Categories (3)',
    isSelected: true,
    names: ['Environment', 'Education', 'Health'],
  },
}

/** More than 9 values: the tooltip list is truncated. */
export const ManyNames: Story = {
  args: {
    label: 'Skills (12)',
    isSelected: true,
    names: [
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
    ],
  },
}

export const Unused: Story = {
  args: { isUnused: true },
}
