import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import CharCounter from './CharCounter.vue'

/** "12/50" counter displayed under text inputs; highlighted when the max is reached. */
const meta = {
  title: 'Base/Form/CharCounter',
  component: CharCounter,
  args: {
    text: 'Ocean clean-up',
    maxLength: 50,
  },
} satisfies Meta<typeof CharCounter>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Empty: Story = {
  args: { text: '' },
}

export const MaxReached: Story = {
  args: { text: 'Exactly ten', maxLength: 10 },
}
