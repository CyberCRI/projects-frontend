import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import { expect, userEvent } from 'storybook/test'
import PageIndex from './PageIndex.vue'

/**
 * Collapsible "Index" (table of contents) box of description pages. The default slot
 * receives `closeSummary` to close it after an anchor is clicked.
 */
const meta = {
  title: 'Base/Navigation/PageIndex',
  component: PageIndex,
  render: () => ({
    components: { PageIndex },
    template: `
      <div style="max-width: 320px">
        <PageIndex>
          <template #default="{ closeSummary }">
            <ul>
              <li><a href="#context" @click="closeSummary">Context</a></li>
              <li><a href="#goals" @click="closeSummary">Goals</a></li>
              <li><a href="#method" @click="closeSummary">Method</a></li>
              <li><a href="#results" @click="closeSummary">Results</a></li>
            </ul>
          </template>
        </PageIndex>
      </div>`,
  }),
} satisfies Meta<typeof PageIndex>

export default meta
type Story = StoryObj<typeof meta>

/** Collapsed: click "Index" to expand. */
export const Default: Story = {}

/** Expanded (via a play function); clicking an entry closes it. */
export const Opened: Story = {
  play: async ({ canvasElement }) => {
    await userEvent.click(canvasElement.querySelector('.summary-header') as HTMLElement)
    await expect(canvasElement.querySelector('.body')).toBeVisible()
  },
}
