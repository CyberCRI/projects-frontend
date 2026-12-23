import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import Title from './Title.vue'

/** Section title with an optional count. */
const meta = {
  title: 'Base/Title',
  component: Title,
  args: { title: 'Members', count: 12 },
} satisfies Meta<typeof Title>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** No count (or 0): the count is hidden. */
export const WithoutCount: Story = {
  args: { count: undefined },
}
