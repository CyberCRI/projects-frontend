import { translatedUsersFixture } from '~~/.storybook/mocks/search'
import UserRecommendationList from './UserRecommendationList.vue'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

/** Recommended profiles with a "Discover more profiles" button. */
const meta = {
  title: 'Search/Recommendations/UserRecommendationList',
  component: UserRecommendationList,
  args: { users: translatedUsersFixture(3) },
  decorators: [() => ({ template: '<div style="max-width: 400px"><story /></div>' })],
} satisfies Meta<typeof UserRecommendationList>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const SingleUser: Story = {
  args: { users: translatedUsersFixture(1) },
}

export const Empty: Story = {
  args: { users: [] },
}
