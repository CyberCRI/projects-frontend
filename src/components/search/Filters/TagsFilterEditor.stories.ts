import { paginated, projectTagsFixture } from '~~/.storybook/mocks/search'
import { getAllOrgClassifications } from 'shared-projects-frontend/apis'
import { expect, mocked, userEvent, waitFor } from 'storybook/test'
import { withOrganization } from '~~/.storybook/mocks/stores'
import { emitsArgs, vModelRender } from '~~/.storybook/utils'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import TagsFilterEditor from './TagsFilterEditor.vue'

/**
 * Tags filter of the search drawer (also used in the project form), built on `useTagSearch`.
 * Without search, the organization's suggested tags (`default_projects_tags`) are listed;
 * typing at least 3 characters searches the tags (`getOrgClassificationTags`, debounced 500 ms).
 * Mocked data: classification 1 "Organization tags" = 8 tags, classification 2 "Skills" = 24 tags.
 */
const meta = {
  title: 'Search/Filters/TagsFilterEditor',
  component: TagsFilterEditor,
  render: vModelRender(TagsFilterEditor),
  decorators: [withOrganization({ default_projects_tags: projectTagsFixture.slice(0, 5) })],
  args: {
    modelValue: [],
    blockedTags: [],
    useProjects: true,
    hideOrganizationTags: false,
    progressiveUpdate: true,
    allSearchMode: true,
    hideCurrentTagsSeparator: false,
    ...emitsArgs('update:modelValue', 'update-tags'),
  },
} satisfies Meta<typeof TagsFilterEditor>

export default meta
type Story = StoryObj<typeof meta>

/** Search in every project tag classification, with the organization's suggested tags. */
export const Default: Story = {}

export const WithSelectedTags: Story = {
  args: { modelValue: projectTagsFixture.slice(0, 2) },
}

export const WithoutSeparator: Story = {
  args: { modelValue: projectTagsFixture.slice(0, 3), hideCurrentTagsSeparator: true },
}

/** Blocked tags (e.g. already on the project) are not suggested. */
export const WithBlockedTags: Story = {
  args: { blockedTags: projectTagsFixture.slice(0, 2) },
}

/** Types "ener" in the search input: matching tags replace the suggestions. */
export const Searching: Story = {
  play: async ({ canvasElement }) => {
    const input = canvasElement.querySelector('.search-input') as HTMLInputElement
    await userEvent.type(input, 'ener')
    await waitFor(() => expect(canvasElement.textContent).toContain('Energy'), {
      timeout: 3000,
    })
  },
}

/** `allSearchMode: false`: a select lets the user pick "suggested tags" or a classification. */
export const PickClassification: Story = {
  args: { allSearchMode: false },
}

/**
 * Classification picker without the "suggested tags" option: the first classification
 * is selected, with its description and its tags (8, few enough to be suggested).
 */
export const ClassificationSelected: Story = {
  args: { allSearchMode: false, hideOrganizationTags: true },
}

/** `progressiveUpdate: false`: changes are emitted with `update-tags` instead of the v-model. */
export const NonProgressiveUpdate: Story = {
  args: { progressiveUpdate: false },
}

/** No tag classification and no suggested tags: "nothing here". */
export const NoClassifications: Story = {
  args: { hideOrganizationTags: true },
  beforeEach() {
    mocked(getAllOrgClassifications).mockResolvedValue(paginated([]) as never)
  },
}
