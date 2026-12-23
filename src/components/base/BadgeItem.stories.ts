import IconImage from '~/components/base/media/IconImage.vue'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import { iconArgType } from '~~/.storybook/utils'
import BadgeItem from './BadgeItem.vue'

const COLORS = [
  'primary-light',
  'primary-dark',
  'green',
  'salmon',
  'ok',
  'warning',
  'grey',
  'disabled',
  'blue',
] as const

const meta = {
  title: 'Base/BadgeItem',
  component: BadgeItem,
  args: { label: 'Ongoing', size: 'big', colors: 'primary-light', simpleText: false },
  argTypes: {
    iconName: iconArgType(),
    size: { control: 'inline-radio', options: ['big', 'small'] },
    colors: { control: 'select', options: ['', ...COLORS] },
  },
  parameters: { layout: 'centered' },
} satisfies Meta<typeof BadgeItem>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithIcon: Story = {
  args: { iconName: 'Check', label: 'Completed' },
}

export const Small: Story = {
  args: { size: 'small', iconName: 'Check' },
}

export const SimpleText: Story = {
  args: { simpleText: true },
}

/** Every `colors` value side by side. */
export const AllColors: Story = {
  render: (args) => ({
    components: { BadgeItem, IconImage },
    setup: () => ({ args, colors: COLORS }),
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 8px">
        <BadgeItem v-for="color in colors" :key="color" v-bind="args" :colors="color" :label="color" />
      </div>`,
  }),
}

/** The `right` slot adds content after the label (e.g. a remove button). */
export const WithRightSlot: Story = {
  args: { label: 'Climate' },
  render: (args) => ({
    components: { BadgeItem, IconImage },
    setup: () => ({ args }),
    template: `
      <BadgeItem v-bind="args">
        <template #right><IconImage name="Close" style="width: 14px; fill: currentColor" /></template>
      </BadgeItem>`,
  }),
}
