import { emitsArgs, iconArgType } from '~~/.storybook/utils'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import LpiSnackbar from './LpiSnackbar.vue'

const meta = {
  title: 'Base/LpiSnackbar',
  component: LpiSnackbar,
  args: { type: 'info', ...emitsArgs('close') },
  argTypes: {
    icon: iconArgType(),
    type: { control: 'inline-radio', options: ['', 'info', 'success', 'warning', 'error'] },
  },
  render: (args) => ({
    components: { LpiSnackbar },
    setup: () => ({ args }),
    template: '<LpiSnackbar v-bind="args">Your changes have been saved.</LpiSnackbar>',
  }),
} satisfies Meta<typeof LpiSnackbar>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Success: Story = {
  args: { type: 'success', icon: 'Check' },
}

export const Warning: Story = {
  args: { type: 'warning', icon: 'AlertOutline' },
}

export const ErrorMessage: Story = {
  args: { type: 'error', icon: 'CloseCircle' },
}

export const Closable: Story = {
  args: { closable: true },
}

export const WithBorder: Story = {
  args: { border: true },
}
