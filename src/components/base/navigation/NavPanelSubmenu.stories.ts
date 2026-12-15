import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import NavPanelSubmenu from './NavPanelSubmenu.vue'
import type { MenuEntry } from './NavPanelMenu.vue'
import { fn } from 'storybook/test'

const base = '/projects/ocean-clean-up'

const moreEntry: MenuEntry = {
  key: 'more',
  condition: true,
  label: 'More',
  icon: 'Tab',
  dataTest: 'submenu-more',
  submenu: [
    { key: 'blog', condition: true, label: 'Blog', icon: 'NewsLine', view: `${base}/blog` },
    { key: 'goals', condition: true, label: 'Goals', icon: 'Trophy', view: `${base}/goals` },
    { key: 'files', condition: true, label: 'Files', icon: 'FileText', view: `${base}/files` },
  ],
}

// story args: `currentTab` must be the same object as one of `entry.submenu`
// for the submenu to start open, so it is picked by index in render()
type StoryArgs = {
  entry: MenuEntry
  currentTabIndex?: number
  onNavigated?: () => void
  'onAction-triggered'?: (entry: MenuEntry) => void
}

/**
 * Collapsible group of `NavPanelMenu` entries (`<details>`), used by `NavPanelMenu`
 * for entries with a `submenu`. Starts open when `currentTab` is one of its entries.
 */
const meta: Meta<StoryArgs> = {
  title: 'Base/Navigation/NavPanelSubmenu',
  component: NavPanelSubmenu,
  args: {
    entry: moreEntry,
    onNavigated: fn(),
    'onAction-triggered': fn(),
  },
  argTypes: {
    currentTabIndex: {
      control: { type: 'number', min: 0 },
      description: 'story only: index of the current tab in `entry.submenu`',
    },
  },
  decorators: [() => ({ template: '<div style="max-width: 260px"><story /></div>' })],
  render: (args) => ({
    components: { NavPanelSubmenu },
    setup() {
      const { currentTabIndex, ...props } = args
      const currentTab =
        currentTabIndex === undefined ? null : (args.entry.submenu?.[currentTabIndex] ?? null)
      return { props, currentTab }
    },
    template: '<NavPanelSubmenu v-bind="props" :current-tab="currentTab" />',
  }),
}

export default meta
type Story = StoryObj<StoryArgs>

/** Collapsed: click the header to expand. */
export const Default: Story = {}

/** The current tab is in the submenu: expanded, with the entry highlighted. */
export const WithCurrentTab: Story = {
  args: { currentTabIndex: 1 },
}
