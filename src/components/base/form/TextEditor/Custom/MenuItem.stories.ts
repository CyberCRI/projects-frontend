import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import { iconArgType } from '~~/.storybook/utils'
import MenuItem from './MenuItem.vue'
import { fn } from 'storybook/test'

/**
 * Single button of the editor toolbars (MenuBar, bubble menus).
 * Shows `icon` when given, otherwise `label`; `title` is the tooltip.
 */
const meta = {
  title: 'Base/Form/TextEditor/Custom/MenuItem',
  component: MenuItem,
  args: {
    icon: 'bold',
    title: 'Bold',
    action: fn(),
  },
  argTypes: { icon: iconArgType() },
} satisfies Meta<typeof MenuItem>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** No icon: the label is shown instead. */
export const WithLabel: Story = {
  args: { icon: undefined, label: 'Small', title: '25% width' },
}

export const Active: Story = {
  args: { isActive: () => true },
}

export const Disabled: Story = {
  args: { isDisabled: true },
}
