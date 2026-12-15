import NavPanelSubenu, { type MenuEntry } from './NavPanelSubenu.vue'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import { emitsArgs } from '~~/.storybook/utils'

const base = '/groups/marine-biology-lab'

const entries: MenuEntry[] = [
  { key: 'home', condition: true, label: 'Home', icon: 'Home', view: `${base}` },
  { key: 'members', condition: true, label: 'Members', icon: 'Users', view: `${base}/members` },
  {
    key: 'projects',
    condition: true,
    label: 'Projects',
    icon: 'Article',
    view: `${base}/projects`,
  },
  { key: 'events', condition: true, label: 'Events', icon: 'Calendar', view: `${base}/events` },
]

/**
 * Older copy of `NavPanelMenu` (no `tabLabel`, no `title`, no text ellipsis).
 * **Not used anywhere in the app**: use `NavPanelMenu` instead.
 */
const meta = {
  title: 'Base/Navigation/NavPanelSubenu',
  component: NavPanelSubenu,
  args: {
    menuEntries: entries,
    ...emitsArgs('navigated', 'action-triggered'),
  },
  decorators: [() => ({ template: '<div style="max-width: 260px"><story /></div>' })],
} satisfies Meta<typeof NavPanelSubenu>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithCurrentTab: Story = {
  args: { currentTab: entries[1] },
}

export const WithSubmenu: Story = {
  args: {
    menuEntries: [
      ...entries.slice(0, 2),
      {
        key: 'more',
        condition: true,
        label: 'More',
        icon: 'Tab',
        submenu: [
          { key: 'news', condition: true, label: 'News', icon: 'NewsLine', view: `${base}/news` },
          {
            key: 'documents',
            condition: true,
            label: 'Documents',
            icon: 'FileText',
            view: `${base}/documents`,
          },
        ],
      },
    ],
  },
}
