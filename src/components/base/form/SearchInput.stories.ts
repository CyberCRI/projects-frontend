import { emitsArgs, vModelRender } from '~~/.storybook/utils'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import SearchInput from './SearchInput.vue'

const meta = {
  title: 'Base/Form/SearchInput',
  component: SearchInput,
  render: vModelRender(SearchInput),
  args: {
    modelValue: '',
    placeholder: 'Search projects, people, groups…',
    ...emitsArgs('update:modelValue', 'enter', 'keyup', 'delete-query'),
  },
} satisfies Meta<typeof SearchInput>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** With a value: the clear (×) button appears. */
export const Filled: Story = {
  args: { modelValue: 'climate' },
}

export const Full: Story = {
  args: { full: true },
}

/** Clicking a suggestion fills the input and emits `enter`. */
export const WithSuggestions: Story = {
  args: {
    modelValue: 'clim',
    suggestions: ['climate', 'climate change', 'climbing'],
  },
}

/** `modelValue` is only updated 500 ms after the last keystroke. */
export const Debounced: Story = {
  args: { debounce: 500 },
}
