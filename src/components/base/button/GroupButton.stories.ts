import { groupOptionsFixture, iconGroupOptionsFixture } from '~~/.storybook/mocks/fixtures'
import { emitsArgs, vModelRender } from '~~/.storybook/utils'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import GroupButton from './GroupButton.vue'

/** Segmented control (radio group) with an animated slider. */
const meta = {
  title: 'Base/Button/GroupButton',
  component: GroupButton,
  render: vModelRender(GroupButton),
  args: {
    options: groupOptionsFixture,
    modelValue: groupOptionsFixture[0].value,
    ...emitsArgs('update:modelValue'),
  },
  argTypes: {
    size: { control: 'inline-radio', options: ['default', 's-small', 's-extra-small'] },
    customColor: { control: 'color' },
  },
} satisfies Meta<typeof GroupButton>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithIcons: Story = {
  args: {
    options: iconGroupOptionsFixture,
    modelValue: iconGroupOptionsFixture[0].value,
    hasIcon: true,
  },
}

export const IconsAndLabels: Story = {
  args: {
    options: [
      { value: 'grid', label: 'Grid', iconName: 'DotsGrid' },
      { value: 'list', label: 'List', iconName: 'ListUnordered' },
    ],
    modelValue: 'grid',
    hasIcon: true,
  },
}

export const Small: Story = {
  args: { size: 's-small' },
}

export const ExtraSmall: Story = {
  args: { size: 's-extra-small' },
}

export const Danger: Story = {
  args: { isDanger: true },
}

export const Vertical: Story = {
  args: { isVertical: true },
}

export const CustomColor: Story = {
  args: { customColor: '#5b7bd5' },
}

export const Boolean: Story = {
  args: {
    options: [
      { value: true, label: 'Yes' },
      { value: false, label: 'No' },
    ],
    modelValue: false,
  },
}
