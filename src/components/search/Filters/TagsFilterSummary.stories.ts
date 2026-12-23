import { projectTagsFixture } from '~~/.storybook/mocks/search'
import { emitsArgs, vModelRender } from '~~/.storybook/utils'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import TagsFilterSummary from './TagsFilterSummary.vue'

/** Selected tags; clicking one removes it from the v-model. Shows "empty" when none. */
const meta = {
  title: 'Search/Filters/TagsFilterSummary',
  component: TagsFilterSummary,
  render: vModelRender(TagsFilterSummary),
  args: {
    modelValue: projectTagsFixture.slice(0, 3),
    ...emitsArgs('update:modelValue'),
  },
} satisfies Meta<typeof TagsFilterSummary>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const ManyTags: Story = {
  args: { modelValue: projectTagsFixture },
}

/** Nothing selected: the translated "empty" label. */
export const Empty: Story = {
  args: { modelValue: [] },
}
