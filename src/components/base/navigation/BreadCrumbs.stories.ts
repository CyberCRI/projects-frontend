import { breadcrumbsFixture } from '~~/.storybook/mocks/fixtures'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import BreadCrumbs from './BreadCrumbs.vue'

/** Home icon followed by the given links; shows `BreadCrumbsSkeleton` while loading. */
const meta = {
  title: 'Base/Navigation/BreadCrumbs',
  component: BreadCrumbs,
  args: { breadcrumbs: breadcrumbsFixture },
} satisfies Meta<typeof BreadCrumbs>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** `groupName` adds a last item linking to the current route. */
export const WithGroupName: Story = {
  args: { breadcrumbs: breadcrumbsFixture.slice(0, 2), groupName: 'Marine biology lab' },
}

export const SingleItem: Story = {
  args: { breadcrumbs: breadcrumbsFixture.slice(0, 1) },
}

export const Empty: Story = {
  args: { breadcrumbs: [] },
}

export const Loading: Story = {
  args: { isLoading: true },
}
