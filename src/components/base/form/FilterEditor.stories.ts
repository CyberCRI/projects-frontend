import { emitsArgs, vModelRender } from '~~/.storybook/utils'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import FilterEditor from './FilterEditor.vue'

const OPTIONS = [
  { id: 1, name: 'Climate' },
  { id: 2, name: 'Education' },
  { id: 3, name: 'Health' },
  { id: 4, name: 'Biodiversity' },
]

/** Checkbox list used in filter drawers. `v-model` is the array of selected options. */
const meta = {
  title: 'Base/Form/FilterEditor',
  component: FilterEditor,
  render: vModelRender(FilterEditor),
  args: {
    options: OPTIONS,
    modelValue: [],
    ...emitsArgs('update:modelValue'),
  },
} satisfies Meta<typeof FilterEditor>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithSelection: Story = {
  args: { modelValue: [OPTIONS[0], OPTIONS[2]] },
}

/** No options: a "nothing here" message is shown. */
export const Empty: Story = {
  args: { options: [] },
}
