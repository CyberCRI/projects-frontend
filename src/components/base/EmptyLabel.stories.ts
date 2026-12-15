import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import EmptyLabel from './EmptyLabel.vue'

/** Placeholder text for an empty value. */
const meta = {
  title: 'Base/EmptyLabel',
  component: EmptyLabel,
  parameters: { layout: 'centered' },
} satisfies Meta<typeof EmptyLabel>

export default meta
type Story = StoryObj<typeof meta>

/** Translated default label. */
export const Default: Story = {}

export const CustomLabel: Story = {
  args: { label: 'No description yet' },
}
