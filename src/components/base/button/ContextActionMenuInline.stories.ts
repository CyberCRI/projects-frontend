import ContextActionMenuInline from './ContextActionMenuInline.vue'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import { emitsArgs } from '~~/.storybook/utils'

/** Inline edit / delete icon buttons (e.g. in a card header). */
const meta = {
  title: 'Base/Button/ContextActionMenuInline',
  component: ContextActionMenuInline,
  args: {
    canEdit: true,
    canDelete: true,
    ...emitsArgs('edit', 'delete'),
  },
} satisfies Meta<typeof ContextActionMenuInline>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const EditOnly: Story = {
  args: { canDelete: false },
}

export const DeleteOnly: Story = {
  args: { canEdit: false },
}

/** `showEmpty` keeps a placeholder for missing actions so buttons stay aligned in lists. */
export const ShowEmpty: Story = {
  args: { canEdit: false, showEmpty: true },
}

/** Nothing allowed: renders an empty container. */
export const NoPermission: Story = {
  args: { canEdit: false, canDelete: false },
}
