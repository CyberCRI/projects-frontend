import LpiDropDownElementButton from './LpiDropDownElementButton.vue'
import { dropDownOptionsFixture } from '~~/.storybook/mocks/fixtures'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import { emitsArgs } from '~~/.storybook/utils'

/** Clickable option of LpiDropDown. Label falls back to `name`, then `value`; it is capitalized. */
const meta = {
  title: 'Base/Form/LpiDropDownElementButton',
  component: LpiDropDownElementButton,
  args: {
    option: dropDownOptionsFixture[0],
    ...emitsArgs('click'),
  },
} satisfies Meta<typeof LpiDropDownElementButton>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** Selected options don't emit `click`. */
export const Selected: Story = {
  args: { selected: true },
}

export const LabelFromValue: Story = {
  args: { option: { id: 9, value: 'capitalized from value' } },
}
