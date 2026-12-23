import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import { expect, userEvent } from 'storybook/test'
import LpiButton from './button/LpiButton.vue'
import MenuTip from './MenuTip.vue'

/**
 * Click the trigger (default slot) to open a small menu (`custom-content` slot).
 * Clicking inside the menu, on the close button or outside closes it.
 */
const meta = {
  title: 'Base/MenuTip',
  component: MenuTip,
  render: () => ({
    components: { MenuTip, LpiButton },
    template: `
      <MenuTip>
        <LpiButton label="Options" />
        <template #custom-content>
          <ul style="display: flex; flex-direction: column; gap: 0.5rem">
            <li><a href="#">Edit project</a></li>
            <li><a href="#">Duplicate project</a></li>
            <li><a href="#">Delete project</a></li>
          </ul>
        </template>
      </MenuTip>`,
  }),
  // leave room for the opened menu (it opens over and to the left of the trigger)
  decorators: [
    () => ({ template: '<div style="min-height: 160px; padding-left: 160px"><story /></div>' }),
  ],
} satisfies Meta<typeof MenuTip>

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
