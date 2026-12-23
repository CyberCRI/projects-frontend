import { projectTagsFixture, skillTagsFixture } from '~~/.storybook/mocks/search'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import TagSearchResults from './TagSearchResults.vue'
import { emitsArgs } from '~~/.storybook/utils'

/**
 * List of tag results. Clicking a result emits `result-clicked`; tags listed
 * in `existingTags` are shown disabled ("already added") and can't be clicked.
 */
const meta = {
  title: 'Search/FilterTags/TagSearchResults',
  component: TagSearchResults,
  args: {
    tagResults: projectTagsFixture.slice(0, 4),
    existingTags: [],
    inModal: false,
    inline: false,
    ...emitsArgs('result-clicked'),
  },
} satisfies Meta<typeof TagSearchResults>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithClassificationName: Story = {
  args: {
    tagResults: skillTagsFixture
      .slice(0, 4)
      .map((tag) => ({ ...tag, classificationName: 'Skills' })),
  },
}

/** Education and Health are already selected: shown disabled. */
export const WithExistingTags: Story = {
  args: { existingTags: [projectTagsFixture[1].id, projectTagsFixture[2].id] },
}

export const ManyResults: Story = {
  args: { tagResults: skillTagsFixture.slice(0, 12) },
}

/** No result: the translated "no result" message. */
export const Empty: Story = {
  args: { tagResults: [] },
}
