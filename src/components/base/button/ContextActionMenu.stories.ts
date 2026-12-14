import ContextActionButton from './ContextActionButton.vue'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import ContextActionMenu from './ContextActionMenu.vue'
import { expect, userEvent } from 'storybook/test'
import { emitsArgs } from '~~/.storybook/utils'

/**
 * "⋯" button opening a small menu with edit / delete actions.
 * Click the button to open it; clicking an action or outside closes it.
 */
const meta = {
  title: 'Base/Button/ContextActionMenu',
  component: ContextActionMenu,
  args: {
    canEdit: true,
    canDelete: true,
    ...emitsArgs('edit', 'delete'),
  },
  // leave room for the opened menu
  decorators: [
    () => ({ template: '<div style="min-height: 160px; padding-left: 120px"><story /></div>' }),
  ],
} satisfies Meta<typeof ContextActionMenu>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** Menu opened (via a play function). */
export const Opened: Story = {
  play: async ({ canvasElement }) => {
    await userEvent.click(canvasElement.querySelector('.menu-tip') as HTMLElement)
    await expect(canvasElement.querySelector('.menu-content')).toBeVisible()
  },
}

export const EditOnly: Story = {
  args: { canDelete: false },
  play: Opened.play,
}

export const DeleteOnly: Story = {
  args: { canEdit: false },
  play: Opened.play,
}

/** The default slot replaces the edit / delete actions. */
export const CustomActions: Story = {
  render: (args) => ({
    components: { ContextActionMenu, ContextActionButton },
    setup: () => ({ args }),
    template: `
      <ContextActionMenu v-bind="args">
        <ContextActionButton action-icon="Copy" action-label="Duplicate" secondary no-border />
        <ContextActionButton action-icon="Archive" action-label="Archive" secondary no-border />
      </ContextActionMenu>`,
  }),
  play: async ({ canvasElement }) => {
    await userEvent.click(canvasElement.querySelector('.menu-tip') as HTMLElement)
  },
}
