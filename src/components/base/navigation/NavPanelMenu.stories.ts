import NavPanelMenu, { type MenuEntry } from './NavPanelMenu.vue'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import { withStores } from '~~/.storybook/mocks/stores'
import { emitsArgs } from '~~/.storybook/utils'

const base = '/projects/ocean-clean-up'

const entries: MenuEntry[] = [
  { key: 'summary', condition: true, label: 'Summary', icon: 'Home', view: `${base}/summary` },
  {
    key: 'description',
    condition: true,
    label: 'Description',
    icon: 'Article',
    view: `${base}/description`,
  },
  { key: 'team', condition: true, label: 'Team', icon: 'Users', view: `${base}/team` },
  {
    key: 'events',
    condition: true,
    label: 'Events',
    icon: 'Calendar',
    view: `${base}/events`,
  },
  // condition false: not rendered
  { key: 'admin', condition: false, label: 'Admin', icon: 'Cog', view: `${base}/admin` },
]

/**
 * Side navigation of the project / group / profile / admin pages. Entries with
 * `condition: false` are hidden, entries with a `submenu` render a `NavPanelSubmenu`.
 * The entry whose `view` matches `currentTab.view` is highlighted.
 */
const meta = {
  title: 'Base/Navigation/NavPanelMenu',
  component: NavPanelMenu,
  args: {
    menuEntries: entries,
    ...emitsArgs('navigated', 'action-triggered'),
  },
  decorators: [() => ({ template: '<div style="max-width: 260px"><story /></div>' })],
} satisfies Meta<typeof NavPanelMenu>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithCurrentTab: Story = {
  args: { currentTab: entries[1] },
}

/** `tabLabel` overrides `label`; long labels are truncated. */
export const LongLabels: Story = {
  args: {
    menuEntries: [
      ...entries.slice(0, 2),
      {
        key: 'resources',
        condition: true,
        label: 'Resources',
        tabLabel: 'Resources, files and links shared by the whole team',
        icon: 'Link',
        view: `${base}/resources`,
      },
    ],
  },
}

/** Entries with a `submenu` are collapsible (`<details>`). */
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
          { key: 'blog', condition: true, label: 'Blog', icon: 'NewsLine', view: `${base}/blog` },
          {
            key: 'goals',
            condition: true,
            label: 'Goals',
            icon: 'Trophy',
            view: `${base}/goals`,
          },
        ],
      },
    ],
  },
}

/**
 * `isAddAction` entries emit `action-triggered` on click; `isNotLink` renders a `<span>`
 * and `actionIcon` adds an icon on the right.
 */
export const WithAddAction: Story = {
  args: {
    menuEntries: [
      ...entries.slice(0, 3),
      {
        key: 'add-tab',
        condition: true,
        label: 'Add a tab',
        icon: 'Plus',
        actionIcon: 'Plus',
        isAddAction: true,
        isNotLink: true,
      },
    ],
  },
}

/** The default slot is rendered before the entries. */
export const WithSlot: Story = {
  render: (args) => ({
    components: { NavPanelMenu },
    setup: () => ({ args }),
    template: `
      <NavPanelMenu v-bind="args">
        <li style="padding: 8px; font-weight: bold">Ocean clean-up</li>
      </NavPanelMenu>`,
  }),
}

/**
 * Unsaved edits pending: clicking the add action waits for the app's
 * "discard changes?" confirmation (not rendered here), so no event is emitted.
 */
export const WithUnsavedEdit: Story = {
  args: WithAddAction.args,
  decorators: [withStores(({ globals }) => (globals.hasUnsavedEdit = true))],
}
