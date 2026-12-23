import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import { iconArgType } from '~~/.storybook/utils'
import LpiButton from './LpiButton.vue'

const meta = {
  title: 'Base/Button/LpiButton',
  component: LpiButton,
  args: {
    label: 'Click me',
  },
  argTypes: {
    btnIcon: iconArgType(['LoaderSimple']),
    color: { control: 'select', options: ['primary-dark', 'red', 'gray', 'white'] },
    textColor: { control: 'select', options: ['primary-dark', 'red', 'gray', 'white'] },
  },
} satisfies Meta<typeof LpiButton>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Secondary: Story = {
  args: { secondary: true },
}

export const WithIcon: Story = {
  args: { btnIcon: 'Plus' },
}

export const IconOnly: Story = {
  args: { label: '', btnIcon: 'Plus', ariaLabel: 'Add' },
}

export const Loading: Story = {
  args: { btnIcon: 'LoaderSimple', label: 'Saving' },
}

export const Disabled: Story = {
  args: { disabled: true },
}

export const AsLink: Story = {
  args: { to: '/', label: 'Go home' },
}
