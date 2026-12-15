import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import { iconArgType } from '~~/.storybook/utils'
import HelpField from './HelpField.vue'

/** Inline help message with an icon. */
const meta = {
  title: 'Base/Form/HelpField',
  component: HelpField,
  args: {
    description: 'Only members of the project can see this information.',
  },
  argTypes: {
    icon: iconArgType(),
  },
} satisfies Meta<typeof HelpField>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const CustomIcon: Story = {
  args: { icon: 'Lock' },
}

/** The default slot replaces the description. */
export const CustomContent: Story = {
  render: (args) => ({
    components: { HelpField },
    setup: () => ({ args }),
    template:
      '<HelpField v-bind="args"><span>Read the <a href="#">documentation</a>.</span></HelpField>',
  }),
}
