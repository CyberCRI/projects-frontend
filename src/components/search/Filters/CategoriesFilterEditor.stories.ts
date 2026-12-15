import { allCategoriesFixture, categoriesFixture } from '~~/.storybook/mocks/search'
import { withProjectCategories } from '~~/.storybook/mocks/stores'
import CategoriesFilterEditor from './CategoriesFilterEditor.vue'
import { emitsArgs, vModelRender } from '~~/.storybook/utils'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

const environment = categoriesFixture[0]
const [, , , renewableEnergy, sustainableFood] = allCategoriesFixture

/**
 * Category tree of the organization (`useProjectCategories().hierarchy`) with checkboxes.
 * Checking a category also checks all its sub-categories (and unchecking unchecks them).
 */
const meta = {
  title: 'Search/Filters/CategoriesFilterEditor',
  component: CategoriesFilterEditor,
  render: vModelRender(CategoriesFilterEditor),
  decorators: [withProjectCategories()],
  args: {
    modelValue: [],
    ...emitsArgs('update:modelValue'),
  },
} satisfies Meta<typeof CategoriesFilterEditor>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithSelection: Story = {
  args: { modelValue: [allCategoriesFixture[1]] },
}

/** A whole branch selected: Environment and its sub-categories (unfolded). */
export const WithBranchSelected: Story = {
  args: { modelValue: [environment, renewableEnergy, sustainableFood] },
}

/** Only a sub-category selected: its parent is unfolded. */
export const WithSubCategorySelected: Story = {
  args: { modelValue: [renewableEnergy] },
}

/** The organization has no category: nothing is rendered. */
export const NoCategories: Story = {
  decorators: [withProjectCategories([])],
}
