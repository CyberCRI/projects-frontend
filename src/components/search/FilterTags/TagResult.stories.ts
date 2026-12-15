import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import { longText } from '~~/.storybook/mocks/fixtures'
import TagResult from './TagResult.vue'

/** One tag in the tag search results: name, optional classification and description. */
const meta = {
  title: 'Search/FilterTags/TagResult',
  component: TagResult,
  args: {
    label: 'Data analysis',
    description: 'Inspecting, cleaning and modelling data to discover useful information.',
    classificationName: '',
  },
} satisfies Meta<typeof TagResult>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithClassification: Story = {
  args: { classificationName: 'Skills' },
}

export const LabelOnly: Story = {
  args: { description: '' },
}

export const LongDescription: Story = {
  args: { classificationName: 'Skills', description: longText },
}
