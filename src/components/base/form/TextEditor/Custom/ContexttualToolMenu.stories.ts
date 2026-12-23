import ContexttualToolMenu from './ContexttualToolMenu.vue'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import MenuItem from './MenuItem.vue'
import { fn } from 'storybook/test'

/**
 * Container of the editor contextual menus (link, image, video, table bubble
 * menus, code block options). It only lays out its default slot.
 */
const meta = {
  title: 'Base/Form/TextEditor/Custom/ContexttualToolMenu',
  component: ContexttualToolMenu,
  render: (args) => ({
    components: { ContexttualToolMenu, MenuItem },
    setup: () => ({ args, action: fn() }),
    template: `
      <ContexttualToolMenu v-bind="args">
        <MenuItem icon="ExternalLink" title="Open link" :action="action" />
        <MenuItem icon="Pen" title="Edit link" :action="action" />
        <MenuItem icon="Close" title="Remove link" :action="action" />
      </ContexttualToolMenu>`,
  }),
} satisfies Meta<typeof ContexttualToolMenu>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** Text items, as in the image / video size menus. */
export const WithLabels: Story = {
  render: (args) => ({
    components: { ContexttualToolMenu, MenuItem },
    setup: () => ({ args, action: fn() }),
    template: `
      <ContexttualToolMenu v-bind="args">
        <MenuItem label="Small" title="25% width" :action="action" />
        <MenuItem label="Medium" title="50% width" :action="action" :is-active="() => true" />
        <MenuItem label="Large" title="75% width" :action="action" />
        <MenuItem label="Full" title="100% width" :action="action" />
        <MenuItem icon="Close" title="Delete image" :action="action" />
      </ContexttualToolMenu>`,
  }),
}
