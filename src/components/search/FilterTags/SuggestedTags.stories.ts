import { projectTagsFixture } from '~~/.storybook/mocks/search'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import { emitsArgs } from '~~/.storybook/utils'
import SuggestedTags from './SuggestedTags.vue'

/**
 * Tags suggested to the user; clicking one emits `add-tag`.
 * Tags whose id is in `currentTags` are hidden.
 */
const meta = {
  title: 'Search/FilterTags/SuggestedTags',
  component: SuggestedTags,
  args: {
    suggestedTags: projectTagsFixture,
    currentTags: [],
    loading: false,
    ...emitsArgs('add-tag'),
  },
} satisfies Meta<typeof SuggestedTags>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** The already selected tags (Climate, Education) are not suggested. */
export const WithCurrentTags: Story = {
  args: { currentTags: [projectTagsFixture[0].id, projectTagsFixture[1].id] },
}

export const Loading: Story = {
  args: { loading: true },
}

/** No suggestion left: nothing is rendered. */
export const Empty: Story = {
  args: { suggestedTags: [] },
}
