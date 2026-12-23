import { emitsArgs, vModelRender } from '~~/.storybook/utils'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import SwitchInput from './SwitchInput.vue'

const meta = {
  title: 'Base/Form/SwitchInput',
  component: SwitchInput,
  render: vModelRender(SwitchInput),
  args: {
    label: 'Public project',
    modelValue: false,
    ...emitsArgs('update:modelValue'),
  },
} satisfies Meta<typeof SwitchInput>

export default meta
type Story = StoryObj<typeof meta>

export const Off: Story = {}

export const On: Story = {
  args: { modelValue: true },
}

export const WithoutLabel: Story = {
  args: { label: null },
}
