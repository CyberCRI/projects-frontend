import HeaderDropDown, { type MenuItem } from './HeaderDropDown.vue'
import { placeholderImage } from '~~/.storybook/mocks/fixtures'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import { expect, fn, userEvent } from 'storybook/test'
import { iconArgType } from '~~/.storybook/utils'

const menuItems: MenuItem[] = [
  { label: 'My profile', leftIcon: 'Account', to: { path: '/profile' } },
  { label: 'Settings', leftIcon: 'Cog', to: { path: '/profile/edit' } },
  { label: 'Log out', leftIcon: 'Logout', action: fn() },
]

const menuItemsWithSubSection: MenuItem[] = [
  { label: 'Documentation', leftIcon: 'HelpCircle', to: { path: '/help' } },
  {
    label: 'Resources',
    leftIcon: 'Article',
    rightIcon: 'ChevronRight',
    action: fn(),
    subSection: [
      { label: 'User guide', src: 'https://example.org/guide.pdf' },
      { label: 'Release notes', src: 'https://example.org/releases' },
    ],
  },
]

/**
 * Header menu (user menu, help, language...): a toggle button and a list of
 * links (`to`), buttons (`action`) or plain text. Closes on click outside.
 */
const meta = {
  title: 'Base/Navigation/HeaderDropDown',
  component: HeaderDropDown,
  args: { label: 'Ada', menuItems },
  argTypes: { icon: iconArgType() },
  // leave room for the opened menu
  decorators: [
    () => ({ template: '<div style="min-height: 240px; padding-left: 120px"><story /></div>' }),
  ],
} satisfies Meta<typeof HeaderDropDown>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** Menu opened (via a play function). */
export const Opened: Story = {
  play: async ({ canvasElement }) => {
    await userEvent.click(canvasElement.querySelector('.drop-down-toggle') as HTMLElement)
    await expect(canvasElement.querySelector('.drop-down-menu')).toBeVisible()
  },
}

export const WithIcon: Story = {
  args: { label: null, icon: 'HelpCircle', menuItems: menuItemsWithSubSection },
}

export const WithSeparator: Story = {
  args: { hasSeparator: true },
  play: Opened.play,
}

/** Items with a `subSection` show nested external links. */
export const WithSubSection: Story = {
  args: { label: 'Help', menuItems: menuItemsWithSubSection },
  play: Opened.play,
}

export const Loading: Story = {
  args: { isLoading: true },
  play: Opened.play,
}

/** The default slot replaces the toggle content (here: an avatar). */
export const CustomToggle: Story = {
  render: (args) => ({
    components: { HeaderDropDown },
    setup: () => ({ args, avatar: placeholderImage('A', { width: 32, height: 32 }) }),
    template: `
      <HeaderDropDown v-bind="args">
        <template #default="{ open }">
          <img :src="avatar" alt="" style="width: 32px; height: 32px; border-radius: 50%" />
          <span style="margin-left: 8px">{{ open ? 'Close' : 'Ada' }}</span>
        </template>
      </HeaderDropDown>`,
  }),
}
