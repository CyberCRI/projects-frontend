import { withAnonymousUser, withConnectedUser } from '~~/.storybook/mocks/stores'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import { emitsArgs } from '~~/.storybook/utils'
import FollowIcon from './FollowIcon.vue'

const meta = {
  title: 'Base/FollowIcon',
  component: FollowIcon,
  decorators: [withConnectedUser()],
  args: {
    followed: false,
    ...emitsArgs('follow', 'unfollow'),
  },
} satisfies Meta<typeof FollowIcon>

export default meta
type Story = StoryObj<typeof meta>

export const NotFollowed: Story = {}

export const Followed: Story = {
  args: { followed: true },
}

export const CustomLabels: Story = {
  args: { followLabel: 'Follow this project', unfollowLabel: 'Stop following' },
}

/** Nothing is rendered for anonymous visitors. */
export const Anonymous: Story = {
  decorators: [withAnonymousUser()],
}
