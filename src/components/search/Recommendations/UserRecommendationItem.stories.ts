import { searchUserFixture, skillFixture, skillTagsFixture } from '~~/.storybook/mocks/search'
import { translateUser } from 'shared-projects-frontend/translate'
import UserRecommendationItem from './UserRecommendationItem.vue'
import type { UserModel } from 'shared-projects-frontend/models'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import { emitsArgs } from '~~/.storybook/utils'

// `skills` is not part of UserModel's type, but the API returns it (and the component reads it)
const user = (skillCount: number, overrides: Partial<UserModel> = {}) =>
  translateUser(
    searchUserFixture(0, {
      skills: skillTagsFixture.slice(0, skillCount).map((tag) => skillFixture(tag)),
      ...overrides,
    } as Partial<UserModel>),
    'en'
  )

/**
 * One profile of the recommendations block (an `<li>`, shown inside a `<ul>`).
 * At most 3 skills are shown; the others are listed in a "+N" tooltip.
 */
const meta = {
  title: 'Search/Recommendations/UserRecommendationItem',
  component: UserRecommendationItem,
  args: { user: user(2), ...emitsArgs('go-to-user') },
  render: (args) => ({
    components: { UserRecommendationItem },
    setup: () => ({ args }),
    template: `
      <ul style="max-width: 400px; list-style: none; padding: 0">
        <UserRecommendationItem v-bind="args" />
      </ul>`,
  }),
} satisfies Meta<typeof UserRecommendationItem>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** More than 3 skills: the extra ones are behind a "+3" badge (hover it). */
export const ManySkills: Story = {
  args: { user: user(6) },
}

export const WithoutSkills: Story = {
  args: { user: user(0) },
}

export const WithoutJob: Story = {
  args: { user: user(2, { job: '' }) },
}
