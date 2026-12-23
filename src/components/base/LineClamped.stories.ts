import { longText, shortText } from '~~/.storybook/mocks/fixtures'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import { emitsArgs } from '~~/.storybook/utils'
import LineClamped from './LineClamped.vue'

/**
 * Clamps its slot content to `lineNumber` lines and emits `overflowState`
 * (true when the content is cut).
 */
const meta = {
  title: 'Base/LineClamped',
  component: LineClamped,
  args: { lineNumber: 1, ...emitsArgs('overflowState') },
  argTypes: {
    lineNumber: { control: { type: 'number', min: 1 } },
    tag: { control: 'select', options: ['div', 'p', 'span', 'h3'] },
  },
  render: (args) => ({
    components: { LineClamped },
    setup: () => ({ args, longText }),
    template: '<LineClamped v-bind="args" style="max-width: 400px">{{ longText }}</LineClamped>',
  }),
} satisfies Meta<typeof LineClamped>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const ThreeLines: Story = {
  args: { lineNumber: 3 },
}

/** Content fits: nothing is cut and `overflowState` is false. */
export const NotOverflowing: Story = {
  args: { lineNumber: 2 },
  render: (args) => ({
    components: { LineClamped },
    setup: () => ({ args, shortText }),
    template: '<LineClamped v-bind="args" style="max-width: 400px">{{ shortText }}</LineClamped>',
  }),
}

export const AsHeading: Story = {
  args: { tag: 'h3', lineNumber: 2 },
}
