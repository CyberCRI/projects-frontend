import { categoriesFixture, childCategoriesFixture } from '~~/.storybook/mocks/search'
import CategoriesFilterSummary from './CategoriesFilterSummary.vue'
import { emitsArgs, vModelRender } from '~~/.storybook/utils'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

/** Selected categories; clicking one removes it from the v-model. */
const meta = {
  title: 'Search/Filters/CategoriesFilterSummary',
  component: CategoriesFilterSummary,
  render: vModelRender(CategoriesFilterSummary),
  args: {
    modelValue: [categoriesFixture[1], categoriesFixture[2]],
    ...emitsArgs('update:modelValue'),
  },
} satisfies Meta<typeof CategoriesFilterSummary>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const ManyCategories: Story = {
  args: { modelValue: [...categoriesFixture, ...childCategoriesFixture] },
}

/** Nothing selected: renders an empty container. */
export const Empty: Story = {
  args: { modelValue: [] },
}
