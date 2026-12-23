import { emitsArgs, iconArgType } from '~~/.storybook/utils'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import HeaderLink from './HeaderLink.vue'

/**
 * Header navigation item: a `NuxtLink` when `to` is set, a button otherwise.
 * It is underlined when the current route name is in `routes`.
 */
const meta = {
  title: 'Base/Navigation/HeaderLink',
  component: HeaderLink,
  args: { label: 'Projects', ...emitsArgs('click') },
  argTypes: { icon: iconArgType() },
} satisfies Meta<typeof HeaderLink>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const AsLink: Story = {
  args: { to: { path: '/search/projects' } },
}

export const WithIcon: Story = {
  args: { label: 'Notifications', icon: 'Bell' },
}

export const IconOnly: Story = {
  args: { label: null, icon: 'AccountCircle', roundedIcon: true },
}

/** The default slot replaces the icon and label. */
export const WithSlot: Story = {
  render: (args) => ({
    components: { HeaderLink },
    setup: () => ({ args }),
    template: '<HeaderLink v-bind="args">Create a <em>project</em></HeaderLink>',
  }),
}
