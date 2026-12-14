import { emitsArgs, iconArgType } from '~~/.storybook/utils'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import LinkButton from './LinkButton.vue'

/** Text-style button; renders a NuxtLink when `to` is set. */
const meta = {
  title: 'Base/Button/LinkButton',
  component: LinkButton,
  args: {
    label: 'See all projects',
    // native click falling through to the root element
    ...emitsArgs('click'),
  },
  argTypes: {
    btnIcon: iconArgType(['LoaderSimple']),
  },
} satisfies Meta<typeof LinkButton>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithIcon: Story = {
  args: { btnIcon: 'Plus', label: 'Add a member' },
}

export const IconOnly: Story = {
  args: { label: '', btnIcon: 'Close' },
}

export const Loading: Story = {
  args: { btnIcon: 'LoaderSimple', label: 'Loading' },
}

export const NoTextTransform: Story = {
  args: { label: 'Keep MiXeD case', noTextTransform: true },
}

export const AsLink: Story = {
  args: { to: '/', label: 'Go home', btnIcon: 'Home' },
}

export const AsExternalLink: Story = {
  args: {
    to: 'https://example.org',
    target: '_blank',
    label: 'Open website',
    btnIcon: 'ExternalLink',
  },
}
