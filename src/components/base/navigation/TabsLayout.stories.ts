import LpiButton from '~/components/base/button/LpiButton.vue'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import { shortText } from '~~/.storybook/mocks/fixtures'
import { emitsArgs } from '~~/.storybook/utils'
import { defineComponent, markRaw } from 'vue'
import TabsLayout from './TabsLayout.vue'

/** Simple tab content: shows the label it receives through `tab.props`. */
const TabContent = markRaw(
  defineComponent({
    name: 'StoryTabContent',
    props: { title: { type: String, required: true } },
    template: `<div style="padding: 1.5rem"><h3>{{ title }}</h3><p>${shortText}</p></div>`,
  })
)

function tabsFixture(labels: string[]) {
  return labels.map((label, index) => ({
    key: `tab-${index}`,
    id: `tab-${index}`,
    label,
    component: TabContent,
    props: { title: label },
  }))
}

/**
 * Tab bar + content. Tabs that don't fit go into a "see more" list (on mobile, all tabs
 * do). Here each tab renders a `component` with `props`; the `routerView` mode renders
 * `<NuxtPage>` and can't be shown in Storybook.
 */
const meta = {
  title: 'Base/Navigation/TabsLayout',
  component: TabsLayout,
  args: {
    tabs: tabsFixture(['Description', 'Team', 'Resources']),
    ...emitsArgs('close'),
  },
} satisfies Meta<typeof TabsLayout>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithoutBorder: Story = {
  args: { border: false },
}

export const AlignLeft: Story = {
  args: { alignLeft: true },
}

export const AlignRight: Story = {
  args: { alignRight: true },
}

/** More tabs than the width allows: the overflow goes into the "see more" list. */
export const ManyTabs: Story = {
  args: {
    tabs: tabsFixture([
      'Description',
      'Team',
      'Resources',
      'Blog entries',
      'Goals',
      'Sustainable development goals',
      'Comments',
      'Announcements',
      'Similar projects',
      'Linked projects',
    ]),
  },
}

/** Extra content next to the tabs through the `button-1` slot. */
export const WithButton: Story = {
  render: (args) => ({
    components: { TabsLayout, LpiButton },
    setup: () => ({ args }),
    template: `
      <TabsLayout v-bind="args">
        <template #button-1><LpiButton label="Edit" btn-icon="Pen" /></template>
      </TabsLayout>`,
  }),
}
