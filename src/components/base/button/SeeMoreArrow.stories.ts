import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import { emitsArgs } from '~~/.storybook/utils'
import SeeMoreArrow from './SeeMoreArrow.vue'

/** "See more →" link used at the end of section headers. Default label is translated. */
const meta = {
  title: 'Base/Button/SeeMoreArrow',
  component: SeeMoreArrow,
  args: {
    // native click falling through to the root element
    ...emitsArgs('click'),
  },
  argTypes: {
    is: { control: 'select', options: [null, 'a', 'button', 'span'] },
  },
} satisfies Meta<typeof SeeMoreArrow>

export default meta
type Story = StoryObj<typeof meta>

/** Default translated label (switch the Locale toolbar to check fr). */
export const Default: Story = {}

export const CustomLabel: Story = {
  args: { label: 'All the news' },
}

export const AsLink: Story = {
  args: { to: '/search/projects' },
}

export const AsButton: Story = {
  args: { is: 'button' },
}
