import BreadCrumbsSkeleton from './BreadCrumbsSkeleton.vue'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

/** Loading placeholder of `BreadCrumbs`. */
const meta = {
  title: 'Base/Navigation/BreadCrumbsSkeleton',
  component: BreadCrumbsSkeleton,
} satisfies Meta<typeof BreadCrumbsSkeleton>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
