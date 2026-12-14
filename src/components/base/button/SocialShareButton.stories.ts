import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import SocialShareButton from './SocialShareButton.vue'
import { spyOn, userEvent } from 'storybook/test'

/**
 * Share button opening a tooltip with Facebook / LinkedIn links.
 * `window.open` is stubbed: clicks are logged in the Actions panel instead of opening a tab.
 */
const meta = {
  title: 'Base/Button/SocialShareButton',
  component: SocialShareButton,
  args: {
    sharedUrl: 'https://projects.example.org/projects/ocean-clean-up',
  },
  beforeEach() {
    const open = spyOn(window, 'open')
      .mockName('window.open')
      .mockImplementation(() => null)
    return () => open.mockRestore()
  },
  // leave room for the opened tooltip
  decorators: [() => ({ template: '<div style="min-height: 140px"><story /></div>' })],
} satisfies Meta<typeof SocialShareButton>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** Tooltip opened (via a play function). */
export const Opened: Story = {
  play: async ({ canvasElement }) => {
    await userEvent.click(canvasElement.querySelector('.external-btn') as HTMLElement)
  },
}

/** Without `sharedUrl`, the current origin is shared. */
export const CurrentPage: Story = {
  args: { sharedUrl: '' },
  play: Opened.play,
}
