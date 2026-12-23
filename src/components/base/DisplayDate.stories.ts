import { dateFixture, dateRangeFixture } from '~~/.storybook/mocks/fixtures'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import DisplayDate from './DisplayDate.vue'

/**
 * Localized date or date range (follows the toolbar locale). Dates are shown
 * in the browser time zone.
 */
const meta = {
  title: 'Base/DisplayDate',
  component: DisplayDate,
  args: { date: dateFixture, time: 'auto' },
  argTypes: {
    time: { control: 'inline-radio', options: ['auto', true, false] },
  },
  parameters: { layout: 'centered' },
} satisfies Meta<typeof DisplayDate>

export default meta
type Story = StoryObj<typeof meta>

/** Single date: time hidden in `auto` mode. */
export const Default: Story = {}

export const DateRange: Story = {
  args: { date: dateRangeFixture },
}

/** Same-day range: `auto` mode shows the hours. */
export const SameDayRange: Story = {
  args: { date: ['2026-03-14T09:30:00Z', '2026-03-14T17:00:00Z'] },
}

export const ForcedTime: Story = {
  args: { time: true },
}

export const WithoutTime: Story = {
  args: { date: ['2026-03-14T09:30:00Z', '2026-03-14T17:00:00Z'], time: false },
}

/** No date: translated "No date" placeholder. */
export const Empty: Story = {
  args: { date: null },
}
