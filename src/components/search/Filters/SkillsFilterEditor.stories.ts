import { getAllOrgClassifications } from 'shared-projects-frontend/apis'
import { paginated, skillTagsFixture } from '~~/.storybook/mocks/search'
import { expect, mocked, userEvent, waitFor } from 'storybook/test'
import { withOrganization } from '~~/.storybook/mocks/stores'
import { emitsArgs, vModelRender } from '~~/.storybook/utils'
import SkillsFilterEditor from './SkillsFilterEditor.vue'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

/**
 * Skills filter of the search drawer (people section), built on `useTagSearch`.
 * Without search, the organization's suggested skills (`default_skills_tags`) are listed;
 * typing at least 3 characters searches the skills (`getOrgClassificationTags`, debounced 500 ms).
 * Mocked data: classification 2 "Skills" holds 24 skills.
 */
const meta = {
  title: 'Search/Filters/SkillsFilterEditor',
  component: SkillsFilterEditor,
  render: vModelRender(SkillsFilterEditor),
  decorators: [withOrganization({ default_skills_tags: skillTagsFixture.slice(0, 6) })],
  args: {
    modelValue: [],
    blockedSkills: [],
    hideOrganizationTags: false,
    allSearchMode: true,
    ...emitsArgs('update:modelValue'),
  },
} satisfies Meta<typeof SkillsFilterEditor>

export default meta
type Story = StoryObj<typeof meta>

/** Search in every skill classification, with the organization's suggested skills. */
export const Default: Story = {}

export const WithSelectedSkills: Story = {
  args: { modelValue: skillTagsFixture.slice(0, 2) },
}

/** Blocked skills (e.g. already owned) are not suggested. */
export const WithBlockedSkills: Story = {
  args: { blockedSkills: skillTagsFixture.slice(0, 3) },
}

/** Types "stat" in the search input: matching skills replace the suggestions. */
export const Searching: Story = {
  play: async ({ canvasElement }) => {
    const input = canvasElement.querySelector('.search-input') as HTMLInputElement
    await userEvent.type(input, 'stat')
    await waitFor(() => expect(canvasElement.textContent).toContain('Statistics'), {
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
 * (24 skills, too many to suggest) is selected and its skills are listed with pagination.
 */
export const ClassificationSkillsList: Story = {
  args: { allSearchMode: false, hideOrganizationTags: true },
}

/** The organization suggests no skill: only the search input. */
export const NoSuggestedSkills: Story = {
  decorators: [withOrganization({ default_skills_tags: [] })],
}

/** No skill classification enabled: the picker only offers "suggested tags". */
export const NoClassifications: Story = {
  args: { allSearchMode: false },
  beforeEach() {
    mocked(getAllOrgClassifications).mockResolvedValue(paginated([]) as never)
  },
}
