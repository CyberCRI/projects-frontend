import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import LpiButton from './button/LpiButton.vue'
import SubPageTitle from './SubPageTitle.vue'

/**
 * Title of a project / group / admin sub-page: `titlePrefix - tab label`
 * (`currentTab.pageLabel`, else `currentTab.label`). Nothing is rendered when
 * `currentTab.noTitle` is set. The default slot is shown on the right.
 */
const meta = {
  title: 'Base/SubPageTitle',
  component: SubPageTitle,
  args: {
    titlePrefix: 'Ocean clean-up',
    currentTab: { label: 'Team' },
  },
} satisfies Meta<typeof SubPageTitle>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** `pageLabel` takes precedence over `label`. */
export const WithPageLabel: Story = {
  args: { currentTab: { label: 'Team', pageLabel: 'Team members' } },
}

export const PrefixOnly: Story = {
  args: { currentTab: {} },
}

export const TabLabelOnly: Story = {
  args: { titlePrefix: '' },
}

/** Aside content through the default slot. */
export const WithAside: Story = {
  render: (args) => ({
    components: { SubPageTitle, LpiButton },
    setup: () => ({ args }),
    template: `
      <SubPageTitle v-bind="args">
        <LpiButton label="Add a member" btn-icon="Plus" />
      </SubPageTitle>`,
  }),
}

/** `noTitle` tab: nothing is rendered. */
export const NoTitle: Story = {
  args: { currentTab: { label: 'Team', noTitle: true } },
}
