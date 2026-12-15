import HeaderItemList, { type Item } from './HeaderItemList.vue'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import { emitsArgs } from '~~/.storybook/utils'
import { fn } from 'storybook/test'

/**
 * Entry of the mobile header menu (`<li>`): a link (`to` / `action`), or an accordion
 * when it has `childItems` (rendered recursively). Emits `close` when an entry is clicked.
 */
const meta = {
  title: 'Base/Navigation/HeaderItemList',
  component: HeaderItemList,
  args: {
    item: { label: 'Projects', leftIcon: 'Article', to: { path: '/search/projects' } },
    ...emitsArgs('close'),
  },
  render: (args) => ({
    components: { HeaderItemList },
    setup: () => ({ args }),
    template:
      '<ul style="list-style: none; padding: 0; max-width: 320px"><HeaderItemList v-bind="args" /></ul>',
  }),
} satisfies Meta<typeof HeaderItemList>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithoutIcon: Story = {
  args: { item: { label: 'People', to: { path: '/search/people' } } },
}

/** `action` is called instead of navigating. */
export const WithAction: Story = {
  args: { item: { label: 'Log out', leftIcon: 'Logout', action: fn() } },
}

const accountItem: Item = {
  label: 'Ada',
  leftIcon: 'Account',
  childItems: [
    { label: 'My profile', leftIcon: 'Account', to: { path: '/profile' } },
    { label: 'Settings', leftIcon: 'Cog', to: { path: '/profile/edit' } },
    { label: 'Log out', leftIcon: 'Logout', action: fn() },
  ],
}

/** Click the header to expand the children. */
export const WithChildren: Story = {
  args: { item: accountItem },
}

export const WithBadge: Story = {
  args: { item: { ...accountItem, badge: 'Admin' } },
}
