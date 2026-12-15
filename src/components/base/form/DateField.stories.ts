import { dateFixture, dateRangeFixture, errorsFixture } from '~~/.storybook/mocks/fixtures'
import { emitsArgs, vModelRender } from '~~/.storybook/utils'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import DateField from './DateField.vue'

/** Date field: shows the selected date and opens DatePickerModal (vue-datepicker). */
const meta = {
  title: 'Base/Form/DateField',
  component: DateField,
  render: vModelRender(DateField),
  args: {
    label: 'Start date',
    modelValue: null,
    ...emitsArgs('update:modelValue'),
  },
} satisfies Meta<typeof DateField>

export default meta
type Story = StoryObj<typeof meta>

export const Empty: Story = {}

export const WithDate: Story = {
  args: { modelValue: dateFixture },
}

export const WithTime: Story = {
  args: { modelValue: dateFixture, timePicker: true },
}

export const Range: Story = {
  args: { label: 'Event dates', modelValue: dateRangeFixture, range: true },
}

export const WithErrors: Story = {
  args: { errors: errorsFixture('The date is required.') },
}

/** Date picker modal opened (via a play function). */
export const PickerOpened: Story = {
  args: { modelValue: dateFixture },
  parameters: { layout: 'fullscreen' },
  play: async ({ canvasElement }) => {
    ;(canvasElement.querySelector('.date-btn') as HTMLElement).click()
  },
}
