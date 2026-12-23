import LpiDropDownElementButton from './LpiDropDownElementButton.vue'
import { dropDownOptionsFixture } from '~~/.storybook/mocks/fixtures'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import { emitsArgs } from '~~/.storybook/utils'
import LpiDropDown from './LpiDropDown.vue'
import { ref } from 'vue'

/**
 * Drop-down with nested options. Items are rendered by the default slot,
 * usually with `LpiDropDownElementButton` (as below, like in ProjectTemplateForm).
 */
const meta = {
  title: 'Base/Form/LpiDropDown',
  component: LpiDropDown,
  args: {
    defaultLabel: 'Select a template',
    options: dropDownOptionsFixture,
    modelValue: null,
    ...emitsArgs('update:modelValue', 'close'),
  },
  render: (args) => ({
    components: { LpiDropDown, LpiDropDownElementButton },
    setup() {
      const value = ref(args.modelValue)
      const select = (option: { id: number }) => {
        value.value = option.id
        args['onUpdate:modelValue']?.(option.id)
      }
      return { args, value, select }
    },
    template: `
      <LpiDropDown :default-label="args.defaultLabel" :options="args.options" :model-value="value" @close="args.onClose">
        <template #default="{ option, selected }">
          <LpiDropDownElementButton :option="option" :selected="selected" @click="select" />
        </template>
      </LpiDropDown>`,
  }),
  decorators: [
    () => ({ template: '<div style="min-height: 320px; max-width: 360px"><story /></div>' }),
  ],
} satisfies Meta<typeof LpiDropDown>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Selected: Story = {
  args: { modelValue: 32 },
}

export const Opened: Story = {
  play: async ({ canvasElement }) => {
    ;(canvasElement.querySelector('.toggle-btn') as HTMLElement).click()
  },
}
