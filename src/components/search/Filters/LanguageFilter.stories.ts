import { withOrganization } from '~~/.storybook/mocks/stores'
import { emitsArgs, vModelRender } from '~~/.storybook/utils'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import LanguageFilter from './LanguageFilter.vue'

/**
 * One checkbox per language of the current organization (`organizations.languages`).
 * The default story organization has `en` and `fr`.
 */
const meta = {
  title: 'Search/Filters/LanguageFilter',
  component: LanguageFilter,
  render: vModelRender(LanguageFilter),
  args: { modelValue: [], ...emitsArgs('update:modelValue') },
} satisfies Meta<typeof LanguageFilter>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithSelection: Story = {
  args: { modelValue: ['fr'] },
}

export const ManyLanguages: Story = {
  args: { modelValue: ['en', 'es'] },
  decorators: [withOrganization({ languages: ['en', 'fr', 'de', 'es', 'nl', 'ca', 'et'] })],
}
