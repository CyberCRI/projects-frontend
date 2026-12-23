import {
  getFeaturedProjects,
  getRandomProjectsRecommendationsForUser,
  getRandomUsersRecommendationsForUser,
} from 'shared-projects-frontend/apis'
import { withConnectedUser } from '~~/.storybook/mocks/stores'
import RecommendationBlock from './RecommendationBlock.vue'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import { paginated } from '~~/.storybook/mocks/search'
import { mocked } from 'storybook/test'

/**
 * "Recommended for you" block: the organization's featured projects followed
 * by random recommended projects, and recommended profiles for logged-in users.
 * Data comes from the mocked `getFeaturedProjects`,
 * `getRandomProjectsRecommendationsForUser` and `getRandomUsersRecommendationsForUser`
 * (defaults in `.storybook/mocks/search.ts`).
 */
const meta = {
  title: 'Search/Recommendations/RecommendationBlock',
  component: RecommendationBlock,
  decorators: [() => ({ template: '<div style="max-width: 400px"><story /></div>' })],
} satisfies Meta<typeof RecommendationBlock>

export default meta
type Story = StoryObj<typeof meta>

/** Anonymous visitor: projects only (users recommendations are not fetched). */
export const Default: Story = {}

/** Logged-in user: recommended profiles are shown below the projects. */
export const LoggedIn: Story = {
  decorators: [withConnectedUser()],
}

/** Requests pending: the skeleton placeholders are shown. */
export const Loading: Story = {
  decorators: [withConnectedUser()],
  beforeEach() {
    mocked(getFeaturedProjects).mockReturnValue(new Promise(() => {}) as never)
    mocked(getRandomProjectsRecommendationsForUser).mockReturnValue(new Promise(() => {}) as never)
    mocked(getRandomUsersRecommendationsForUser).mockReturnValue(new Promise(() => {}) as never)
  },
}

/** No featured project and no recommendation: only the title remains. */
export const Empty: Story = {
  decorators: [withConnectedUser()],
  beforeEach() {
    mocked(getFeaturedProjects).mockResolvedValue(paginated([]) as never)
    mocked(getRandomProjectsRecommendationsForUser).mockResolvedValue([] as never)
    mocked(getRandomUsersRecommendationsForUser).mockResolvedValue([] as never)
  },
}

/** A request failed: the translated error message replaces the block. */
export const FetchError: Story = {
  beforeEach() {
    mocked(getRandomProjectsRecommendationsForUser).mockRejectedValue(
      new Error('500 Internal Server Error')
    )
  },
}
