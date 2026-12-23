import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import { useArgs } from 'storybook/preview-api'
import { emitsArgs } from '~~/.storybook/utils'
import FilterDrawer from './FilterDrawer.vue'

const options = [
  { id: 1, name: 'Climate' },
  { id: 2, name: 'Health' },
  { id: 3, name: 'Education' },
  { id: 4, name: 'Biodiversity' },
  { id: 5, name: 'Energy' },
]

/**
 * Drawer to pick filters (two v-models: `open` and `modelValue`). The
 * selection is only applied on confirm; closing discards it.
 */
const meta = {
  title: 'Base/FilterDrawer',
  component: FilterDrawer,
  args: {
    open: true,
    title: 'Filter by topic',
    options,
    modelValue: [],
    ...emitsArgs('update:open', 'update:modelValue'),
  },
  parameters: { layout: 'fullscreen' },
  // both v-models are written back to the args (vModelRender only handles one)
  render: (args) => {
    const [, updateArgs] = useArgs()
    return {
      components: { FilterDrawer },
      setup() {
        const onOpen = (value: boolean) => updateArgs({ open: value })
        const onModelValue = (value: unknown[]) => updateArgs({ modelValue: value })
        return { args, onOpen, onModelValue }
      },
      template: `
        <FilterDrawer
          v-bind="args"
          @update:open="onOpen"
          @update:model-value="onModelValue"
        />`,
    }
  },
} satisfies Meta<typeof FilterDrawer>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithSelection: Story = {
  args: { modelValue: [options[0], options[3]] },
}

export const NoOptions: Story = {
  args: { options: [] },
}
