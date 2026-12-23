import { emitsArgs, iconArgType } from '~~/.storybook/utils'
import ContextActionButton from './ContextActionButton.vue'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

/** Small round icon button used for contextual actions (edit, delete, close…). */
const meta = {
  title: 'Base/Button/ContextActionButton',
  component: ContextActionButton,
  args: {
    actionIcon: 'Pen',
    // native click falling through to the root element
    ...emitsArgs('click'),
  },
  argTypes: {
    actionIcon: iconArgType(),
  },
} satisfies Meta<typeof ContextActionButton>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Secondary: Story = {
  args: { secondary: true },
}

export const NoBorder: Story = {
  args: { secondary: true, noBorder: true },
}

export const WithLabel: Story = {
  args: { actionLabel: 'Edit', secondary: true, noBorder: true },
}

export const Disabled: Story = {
  args: { disabled: true },
}

/** The variants used across the app. */
export const CommonActions: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    components: { ContextActionButton },
    template: `
      <div style="display: flex; gap: 1rem; align-items: center">
        <ContextActionButton action-icon="Pen" />
        <ContextActionButton action-icon="TrashCanOutline" />
        <ContextActionButton action-icon="Close" secondary no-border />
        <ContextActionButton action-icon="DotsHorizontal" secondary no-border />
        <ContextActionButton action-icon="Plus" secondary />
      </div>`,
  }),
}
