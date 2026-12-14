import { emitsArgs, vModelRender } from '~~/.storybook/utils'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import RadioButton from './RadioButton.vue'
import { ref } from 'vue'

/** A radio is checked when `modelValue === value`. */
const meta = {
  title: 'Base/Form/RadioButton',
  component: RadioButton,
  render: vModelRender(RadioButton),
  args: {
    label: 'Public',
    value: 'public',
    radioGroup: 'visibility',
    modelValue: null,
    ...emitsArgs('update:modelValue'),
  },
} satisfies Meta<typeof RadioButton>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Checked: Story = {
  args: { modelValue: 'public' },
}

export const Disabled: Story = {
  args: { disabled: true },
}

export const AsButton: Story = {
  args: { asButton: true, modelValue: 'public' },
}

/** Several radios sharing the same v-model. */
export const Group: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    components: { RadioButton },
    setup: () => ({ visibility: ref('org') }),
    template: `
      <div style="display: flex; flex-direction: column; gap: .5rem">
        <RadioButton v-model="visibility" radio-group="visibility" value="public" label="Public" />
        <RadioButton v-model="visibility" radio-group="visibility" value="org" label="Organization only" />
        <RadioButton v-model="visibility" radio-group="visibility" value="private" label="Private" />
        <p>Selected: {{ visibility }}</p>
      </div>`,
  }),
}
