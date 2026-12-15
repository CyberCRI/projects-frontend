import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import { longText } from '~~/.storybook/mocks/fixtures'
import PageStickyHead from './PageStickyHead.vue'

/**
 * Sticky bar under the navbar of description pages. Once stuck (scrolled to the top,
 * tablet width and up) it recalls `pageTitle` on the left. The default slot receives
 * `anchorOffset`, `isHeaderSticked` and `computeAnchorOffset`.
 */
const meta = {
  title: 'Base/Navigation/PageStickyHead',
  component: PageStickyHead,
  args: { pageTitle: 'Ocean clean-up' },
  render: (args) => ({
    components: { PageStickyHead },
    setup: () => ({ args, longText }),
    template: `
      <div>
        <PageStickyHead v-bind="args">
          <template #default="{ anchorOffset, isHeaderSticked }">
            <span style="font-size: 0.8rem">
              anchorOffset: {{ anchorOffset }} · sticked: {{ isHeaderSticked }}
            </span>
          </template>
        </PageStickyHead>
        <p v-for="i in 12" :key="i">{{ longText }}</p>
      </div>`,
  }),
} satisfies Meta<typeof PageStickyHead>

export default meta
type Story = StoryObj<typeof meta>

/** Scroll the canvas to see the bar stick and show the title. */
export const Default: Story = {}

/** Scrolled down (via a play function): the page title is recalled in the bar. */
export const Sticked: Story = {
  parameters: { layout: 'fullscreen', docs: { story: { inline: false, height: '400px' } } },
  play: async () => {
    window.scrollTo(0, 400)
    window.dispatchEvent(new Event('scroll'))
  },
}
