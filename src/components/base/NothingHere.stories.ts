import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import NothingHere from './NothingHere.vue'

/** Empty-state placeholder for lists. Without `label`, shows the translated "Nothing here...". */
const meta = {
  title: 'Base/NothingHere',
  component: NothingHere,
  parameters: { layout: 'centered' },
} satisfies Meta<typeof NothingHere>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const CustomLabel: Story = {
  args: { label: 'No project in this group yet' },
}
