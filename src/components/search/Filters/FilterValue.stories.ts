import { emitsArgs, iconArgType } from '~~/.storybook/utils'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import FilterValue from './FilterValue.vue'

/** A filter value pill (selected tag, category…), with an optional icon. */
const meta = {
  title: 'Search/Filters/FilterValue',
  component: FilterValue,
  args: { label: 'Climate', type: '', ...emitsArgs('click') },
  argTypes: {
    icon: iconArgType(),
    type: { control: 'select', options: ['', 'suggested', 'actionable'] },
  },
  parameters: { layout: 'centered' },
} satisfies Meta<typeof FilterValue>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** Removable value, as in the current tags. */
export const WithIcon: Story = {
  args: { icon: 'Close', type: 'actionable' },
}

/** Lighter style used for suggestions. */
export const Suggested: Story = {
  args: { type: 'suggested' },
}

export const LongLabel: Story = {
  args: { label: 'Community management and facilitation', icon: 'Close' },
}
