import { paginated, projectTagsFixture } from '~~/.storybook/mocks/search'
import { getOrgClassificationTags } from 'shared-projects-frontend/apis'
import { expect, mocked, userEvent, waitFor } from 'storybook/test'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import { emitsArgs } from '~~/.storybook/utils'
import TagResults from './TagResults.vue'

/**
 * Tags of a classification fetched with `getOrgClassificationTags` (debounced 500 ms),
 * with pagination (`clientAPI` follows the next/previous URLs).
 * Mocked data: classification 1 = 8 project tags, classification 2 = 24 skills (3 pages).
 * A search only runs from 3 characters, unless `showPreSearchList` is set.
 */
const meta = {
  title: 'Search/FilterTags/TagResults',
  component: TagResults,
  args: {
    search: '',
    classificationId: 2,
    type: '',
    searchAll: false,
    existingTags: [],
    showPreSearchList: true,
    ...emitsArgs('add-tag', 'results-count'),
  },
  argTypes: {
    classificationId: { control: 'select', options: [1, 2] },
    type: { control: 'select', options: ['', 'projects', 'skills'] },
  },
} satisfies Meta<typeof TagResults>

export default meta
type Story = StoryObj<typeof meta>

/** All the skills (24 tags, 3 pages), with pagination. */
export const Default: Story = {}

/** Goes to the second page with the pagination buttons. */
export const SecondPage: Story = {
  play: async ({ canvasElement }) => {
    const next = await waitFor(
      () => {
        const el = canvasElement.querySelector('.pagination li:last-child svg')
        expect(el).toBeTruthy()
        return el as Element
      },
      { timeout: 3000 }
    )
    await userEvent.click(next)
    await waitFor(() =>
      expect(canvasElement.querySelector('.pagination li.current')?.textContent?.trim()).toBe('2')
    )
  },
}

/** Classification with few tags: a single page, no pagination. */
export const SinglePage: Story = {
  args: { classificationId: 1 },
}

export const WithSearch: Story = {
  args: { search: 'data' },
}

/** Search in every skill classification of the organization (`enabled-for-skills`). */
export const SearchAllSkills: Story = {
  args: { searchAll: true, type: 'skills', classificationId: undefined },
}

/** Climate and Education are already selected: shown disabled. */
export const WithExistingTags: Story = {
  args: {
    classificationId: 1,
    existingTags: [projectTagsFixture[0].id, projectTagsFixture[1].id],
  },
}

export const NoResult: Story = {
  beforeEach() {
    mocked(getOrgClassificationTags).mockResolvedValue(paginated([]) as never)
  },
}

/** The API never answers. */
export const Loading: Story = {
  beforeEach() {
    mocked(getOrgClassificationTags).mockReturnValue(new Promise<never>(() => {}))
  },
}

/** The API fails: the component falls back to an empty list. */
export const ApiError: Story = {
  beforeEach() {
    mocked(getOrgClassificationTags).mockRejectedValue(new Error('500'))
  },
}
