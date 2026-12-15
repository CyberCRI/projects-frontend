import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import LpiButton from './button/LpiButton.vue'
import ToolTip from './ToolTip.vue'

const PLACEMENTS = [
  'auto',
  'top-start',
  'top',
  'top-end',
  'right-start',
  'right',
  'right-end',
  'bottom-start',
  'bottom',
  'bottom-end',
  'left-start',
  'left',
  'left-end',
] as const

/**
 * Popper tooltip around its default slot (the trigger). Shows `content`
 * (plain text) or the `custom-content` slot. Opens on click, or on hover with
 * `hover`; `forceShow` keeps it open.
 */
const meta = {
  title: 'Base/ToolTip',
  component: ToolTip,
  args: {
    content: 'Only members of the project can edit it.',
    placement: 'top',
  },
  argTypes: {
    placement: { control: 'select', options: PLACEMENTS },
  },
  render: (args) => ({
    components: { ToolTip, LpiButton },
    setup: () => ({ args }),
    template: '<ToolTip v-bind="args"><LpiButton label="Click me" secondary /></ToolTip>',
  }),
  parameters: { layout: 'centered' },
  // leave room for the tooltip around the trigger
  decorators: [() => ({ template: '<div style="padding: 6rem 12rem"><story /></div>' })],
} satisfies Meta<typeof ToolTip>

export default meta
type Story = StoryObj<typeof meta>

/** Click the button to toggle the tooltip. */
export const Default: Story = {}

/** Kept open with `forceShow`. */
export const Shown: Story = {
  args: { forceShow: true },
}

/** Opens when hovering the trigger. */
export const OnHover: Story = {
  args: { hover: true },
}

export const Secondary: Story = {
  args: { forceShow: true, secondary: true },
}

export const WithoutArrow: Story = {
  args: { forceShow: true, arrow: false },
}

export const Placement: Story = {
  args: { forceShow: true, placement: 'right' },
}

/** Rich content through the `custom-content` slot (`content` must be empty). */
export const CustomContent: Story = {
  args: { content: undefined, forceShow: true },
  render: (args) => ({
    components: { ToolTip, LpiButton },
    setup: () => ({ args }),
    template: `
      <ToolTip v-bind="args">
        <LpiButton label="Skill level" secondary />
        <template #custom-content>
          <div style="max-width: 16rem">
            <strong>Expert</strong>
            <p>Can teach the skill and lead a team on it.</p>
          </div>
        </template>
      </ToolTip>`,
  }),
}

/** Disabled: clicking the trigger does nothing. */
export const Disabled: Story = {
  args: { disabled: true },
}
