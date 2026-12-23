import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import NavPanelLoader from './NavPanelLoader.vue'

/** Centered `LoaderSimple` with vertical padding, shown while a nav-panel page loads. */
const meta = {
  title: 'Base/Layouts/NavPanelLoader',
  component: NavPanelLoader,
} satisfies Meta<typeof NavPanelLoader>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
