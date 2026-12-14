import UnmodifiedFormWarning from './UnmodifiedFormWarning.vue'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

/** Translated warning shown in form footers when nothing was changed. */
const meta = {
  title: 'Base/Form/UnmodifiedFormWarning',
  component: UnmodifiedFormWarning,
} satisfies Meta<typeof UnmodifiedFormWarning>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
