import { dateFixture, dateRangeFixture } from '~~/.storybook/mocks/fixtures'
import { emitsArgs, vModelRender } from '~~/.storybook/utils'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import DatePickerModal from './DatePickerModal.vue'

/**
 * Date (or date range) picker in a `DialogModal` (vue-datepicker). The selection is local
 * until "Confirm", which updates the v-model and emits `close`.
 * Opened by `DateField`; see also _Base/Form/DateField_.
 */
const meta = {
  title: 'Base/Modal/DatePickerModal',
  component: DatePickerModal,
  render: vModelRender(DatePickerModal),
  args: {
    modelValue: dateFixture,
    ...emitsArgs('update:modelValue', 'close'),
  },
  parameters: {
    layout: 'fullscreen',
    // the modal is teleported to <body>: isolate each story in its own iframe on the Docs page
    docs: { story: { inline: false, height: '700px' } },
  },
} satisfies Meta<typeof DatePickerModal>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Empty: Story = {
  args: { modelValue: undefined },
}

/** "Add time" button switches to the start time picker. */
export const WithTimePicker: Story = {
  args: { timePicker: true },
}

/** Two calendars; `modelValue` is a `[start, end]` pair (required in range mode). */
export const Range: Story = {
  args: { range: true, modelValue: dateRangeFixture },
}

export const RangeWithTimePicker: Story = {
  args: { range: true, timePicker: true, modelValue: dateRangeFixture },
}
