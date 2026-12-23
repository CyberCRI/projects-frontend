import { longText, shortText } from '~~/.storybook/mocks/fixtures'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import RevealableClamped from './RevealableClamped.vue'

/**
 * Text clamped to `lineNumber` lines; when it overflows, a chevron reveals
 * the full text in a floating box.
 */
const meta = {
  title: 'Base/RevealableClamped',
  component: RevealableClamped,
  args: { textContent: longText, lineNumber: 1 },
  argTypes: {
    lineNumber: { control: { type: 'number', min: 1 } },
    is: { control: 'select', options: ['div', 'p', 'span', 'h3'] },
  },
  // constrained width so the text overflows, room below for the revealed box
  decorators: [
    () => ({ template: '<div style="max-width: 400px; min-height: 260px"><story /></div>' }),
  ],
} satisfies Meta<typeof RevealableClamped>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const ThreeLines: Story = {
  args: { lineNumber: 3 },
}

/** Short text: not clamped, no chevron. */
export const ShortText: Story = {
  args: { textContent: shortText, lineNumber: 2 },
}

export const CustomStyles: Story = {
  args: {
    lineNumber: 2,
    styleLimited: { fontStyle: 'italic' },
    styleFull: { fontWeight: 700 },
  },
}
