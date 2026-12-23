import { skillTagsFixture } from '~~/.storybook/mocks/search'
import { emitsArgs, vModelRender } from '~~/.storybook/utils'
import SkillsFilterSummary from './SkillsFilterSummary.vue'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

/** Selected skills (tags); clicking one removes it from the v-model. */
const meta = {
  title: 'Search/Filters/SkillsFilterSummary',
  component: SkillsFilterSummary,
  render: vModelRender(SkillsFilterSummary),
  args: {
    modelValue: skillTagsFixture.slice(0, 4),
    ...emitsArgs('update:modelValue'),
  },
} satisfies Meta<typeof SkillsFilterSummary>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const ManySkills: Story = {
  args: { modelValue: skillTagsFixture.slice(0, 12) },
}

/** Nothing selected: nothing is rendered. */
export const Empty: Story = {
  args: { modelValue: [] },
}
