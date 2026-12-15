import LpiButton from '~/components/base/button/LpiButton.vue'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import { emitsArgs } from '~~/.storybook/utils'
import FetchAsync from './FetchAsync.vue'

/** Wrapper that blocks clicks and dims its content while `asyncing`. */
const meta = {
  title: 'Base/FetchAsync',
  component: FetchAsync,
  args: { asyncing: false, opacity: 0.8, ...emitsArgs('click') },
  argTypes: {
    opacity: { control: { type: 'range', min: 0, max: 1, step: 0.1 } },
  },
  parameters: { layout: 'centered' },
  render: (args) => ({
    components: { FetchAsync, LpiButton },
    setup: () => ({ args }),
    template: `
      <FetchAsync v-bind="args">
        <LpiButton label="Follow project" btn-icon="HeartOutline" />
      </FetchAsync>`,
  }),
} satisfies Meta<typeof FetchAsync>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** Clicks are ignored (no `click` emitted), wait cursor. */
export const Asyncing: Story = {
  args: { asyncing: true },
}

export const AsyncingLowOpacity: Story = {
  args: { asyncing: true, opacity: 0.3 },
}
