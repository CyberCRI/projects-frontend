import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import NavPanelAside from './NavPanelAside.vue'

/**
 * Container of a page's side navigation (`ProjectNavPanel`, `GroupNavPanel`…).
 * 16rem wide on desktop; a fixed, scrollable sheet under the header on mobile.
 */
const meta = {
  title: 'Base/Layouts/NavPanelAside',
  component: NavPanelAside,
  render: () => ({
    components: { NavPanelAside },
    template: `
      <NavPanelAside>
        <nav style="display: flex; flex-direction: column; gap: .75rem">
          <strong>Ocean clean-up</strong>
          <a href="#">Description</a>
          <a href="#">Team</a>
          <a href="#">Goals</a>
          <a href="#">Resources</a>
          <a href="#">Blog</a>
        </nav>
      </NavPanelAside>`,
  }),
} satisfies Meta<typeof NavPanelAside>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** Below the tablet breakpoint the panel becomes a fixed sheet on the left. */
export const Mobile: Story = {
  globals: { viewport: { value: 'mobile1', isRotated: false } },
  parameters: { layout: 'fullscreen' },
}
