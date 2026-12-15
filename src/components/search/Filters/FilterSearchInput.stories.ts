import { emitsArgs, vModelRender } from '~~/.storybook/utils'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import FilterSearchInput from './FilterSearchInput.vue'
import type { ConcreteComponent } from 'vue'

// `placeholder` is not a prop: it falls through to the <input> (v-bind="attrs"),
// so the story args are typed explicitly
type StoryArgs = {
  modelValue?: string
  placeholder?: string
}

/** Plain text input used in the filter editors. Enter emits `enter`. */
const meta: Meta<StoryArgs> = {
  title: 'Search/Filters/FilterSearchInput',
  component: FilterSearchInput as unknown as ConcreteComponent<StoryArgs>,
  render: vModelRender(FilterSearchInput),
  args: {
    modelValue: '',
    placeholder: 'Search a skill',
    ...emitsArgs('update:modelValue', 'enter'),
  },
}

export default meta
type Story = StoryObj<StoryArgs>

export const Default: Story = {}

export const Filled: Story = {
  args: { modelValue: 'Machine learning' },
}
