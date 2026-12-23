import { projectTagsFixture, skillTagsFixture } from '~~/.storybook/mocks/search'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import { emitsArgs } from '~~/.storybook/utils'
import CurrentTags from './CurrentTags.vue'

/**
 * Selected tags of a filter: each one is a removable `FilterValue`
 * (clicking it emits `remove-tag`). Renders nothing when there is no tag.
 */
const meta = {
  title: 'Search/FilterTags/CurrentTags',
  component: CurrentTags,
  args: {
    currentTags: projectTagsFixture.slice(0, 3),
    showSeparator: false,
    ...emitsArgs('remove-tag'),
  },
} satisfies Meta<typeof CurrentTags>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** Tags separated by the translated "or". */
export const WithSeparator: Story = {
  args: { showSeparator: true },
}

export const SingleTag: Story = {
  args: { currentTags: projectTagsFixture.slice(0, 1) },
}

export const ManyTags: Story = {
  args: { currentTags: skillTagsFixture.slice(0, 14) },
}

/** No tag: nothing is rendered. */
export const Empty: Story = {
  args: { currentTags: [] },
}
