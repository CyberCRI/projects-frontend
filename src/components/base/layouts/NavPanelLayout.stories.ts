import { breadcrumbsFixture, longText } from '~~/.storybook/mocks/fixtures'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import NavPanelLayout from './NavPanelLayout.vue'
import { useArgs } from 'storybook/preview-api'
import { emitsArgs } from '~~/.storybook/utils'
import NavPanelAside from './NavPanelAside.vue'
import { computed } from 'vue'

/**
 * Two-column page layout (group / project / profile pages): a collapsible
 * nav panel and a content panel with breadcrumbs.
 *
 * The parent owns `isNavCollapsed`: here the toggle buttons and the mobile
 * backdrop update the `isNavCollapsed` control, like the pages do.
 * The toggle buttons only show below the desktop breakpoint (see _Mobile_).
 */
const meta = {
  title: 'Base/Layouts/NavPanelLayout',
  component: NavPanelLayout,
  parameters: { layout: 'fullscreen' },
  args: {
    breadcrumbs: breadcrumbsFixture,
    isNavCollapsed: false,
    isLoading: false,
    ...emitsArgs('toggle-nav-panel', 'collapse-nav-panel'),
  },
  render: (args) => {
    const [, updateArgs] = useArgs()
    return {
      components: { NavPanelLayout, NavPanelAside },
      setup() {
        // the spied handlers are called by our listeners, not bound twice
        const spies = args as unknown as Record<string, (() => void) | undefined>
        const bound = computed(() => {
          const {
            'onToggle-nav-panel': _toggle,
            'onCollapse-nav-panel': _collapse,
            ...rest
          } = spies
          return rest
        })
        const onToggle = () => {
          spies['onToggle-nav-panel']?.()
          updateArgs({ isNavCollapsed: !args.isNavCollapsed })
        }
        const onCollapse = () => {
          spies['onCollapse-nav-panel']?.()
          updateArgs({ isNavCollapsed: true })
        }
        return { args, bound, onToggle, onCollapse, longText }
      },
      template: `
        <div style="padding: 0 1rem">
          <NavPanelLayout
            v-bind="bound"
            @toggle-nav-panel="onToggle"
            @collapse-nav-panel="onCollapse"
          >
            <template #nav-panel>
              <NavPanelAside v-if="!args.isNavCollapsed">
                <nav style="display: flex; flex-direction: column; gap: .75rem">
                  <strong>Ocean clean-up</strong>
                  <a href="#">Description</a>
                  <a href="#">Team</a>
                  <a href="#">Goals</a>
                  <a href="#">Resources</a>
                </nav>
              </NavPanelAside>
            </template>
            <template #content>
              <h2>Description</h2>
              <p>{{ longText }}</p>
              <p>{{ longText }}</p>
            </template>
          </NavPanelLayout>
        </div>`,
    }
  },
} satisfies Meta<typeof NavPanelLayout>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const NavCollapsed: Story = {
  args: { isNavCollapsed: true },
}

/** No breadcrumbs: only the home icon is shown. */
export const NoBreadcrumbs: Story = {
  args: { breadcrumbs: [] },
}

/**
 * Below the tablet breakpoint the panel overlays the content with a backdrop;
 * click the backdrop or the fold button to collapse it.
 */
export const Mobile: Story = {
  globals: { viewport: { value: 'mobile1', isRotated: false } },
}

/** While loading, the mobile backdrop is hidden. */
export const MobileLoading: Story = {
  args: { isLoading: true },
  globals: { viewport: { value: 'mobile1', isRotated: false } },
}
