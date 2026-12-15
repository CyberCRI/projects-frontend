import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import { emitsArgs } from '~~/.storybook/utils'
import SectionHeader from './SectionHeader.vue'

/** Title of a home / page section, with an optional count and a "see more" link. */
const meta = {
  title: 'Base/SectionHeader',
  component: SectionHeader,
  args: {
    title: 'Projects',
    quantity: 42,
    buttonLabel: 'See all',
    hasButton: true,
    ...emitsArgs('redirect-button-clicked'),
  },
} satisfies Meta<typeof SectionHeader>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithoutQuantity: Story = {
  args: { quantity: undefined },
}

export const WithoutButton: Story = {
  args: { hasButton: false },
}

/** No `buttonLabel`: the button falls back to its default label. */
export const DefaultButtonLabel: Story = {
  args: { buttonLabel: undefined },
}
