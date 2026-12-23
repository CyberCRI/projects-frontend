import { emitsArgs, vModelRender } from '~~/.storybook/utils'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import LpiCheckbox from './LpiCheckbox.vue'

const meta = {
  title: 'Base/Form/LpiCheckbox',
  component: LpiCheckbox,
  render: vModelRender(LpiCheckbox),
  args: {
    label: 'I accept the terms and conditions',
    modelValue: false,
    ...emitsArgs('update:modelValue'),
  },
} satisfies Meta<typeof LpiCheckbox>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Checked: Story = {
  args: { modelValue: true },
}

export const Disabled: Story = {
  args: { disabled: true },
}

export const DisabledChecked: Story = {
  args: { disabled: true, modelValue: true },
}

export const AsButton: Story = {
  args: { asButton: true, label: 'Open source' },
}

export const AsButtonChecked: Story = {
  args: { asButton: true, label: 'Open source', modelValue: true },
}
