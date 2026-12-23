import { emitsArgs, iconArgType } from '~~/.storybook/utils'
import ExternalLabelButton from './ExternalLabelButton.vue'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

/** Round icon button with its label displayed next to (or under) it. */
const meta = {
  title: 'Base/Button/ExternalLabelButton',
  component: ExternalLabelButton,
  args: {
    label: 'Share',
    btnIcon: 'Share',
    // native click falling through to the root element
    ...emitsArgs('click'),
  },
  argTypes: {
    btnIcon: iconArgType(),
  },
} satisfies Meta<typeof ExternalLabelButton>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const VerticalLayout: Story = {
  args: { verticalLayout: true },
}

export const ReversedOrder: Story = {
  args: { reversedOrder: true },
}

export const WithBorder: Story = {
  args: { hasBorder: true },
}

/** Counter badge over the icon. */
export const WithCounter: Story = {
  args: { label: 'Notifications', btnIcon: 'Bell', nbButton: 3 },
}

/** Label only visible on hover. */
export const LabelOnHover: Story = {
  args: { verticalLayout: true, labelOnHover: true },
}

export const IconOnly: Story = {
  args: { label: '' },
}

export const AsLink: Story = {
  args: { label: 'Home', btnIcon: 'Home', to: '/' },
}

/** The `icon` slot replaces the IconImage. */
export const CustomIconSlot: Story = {
  render: (args) => ({
    components: { ExternalLabelButton },
    setup: () => ({ args }),
    template: `
      <ExternalLabelButton v-bind="args" label="Custom">
        <template #icon><span style="font-size: 1.5rem">🌍</span></template>
      </ExternalLabelButton>`,
  }),
}
