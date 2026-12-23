import TipTapCollaborativeConnectedStatus from './TipTapCollaborativeConnectedStatus.vue'
import type { CollaborativeUser } from 'shared-projects-frontend/interfaces'
import { imageFixture } from '~~/.storybook/mocks/fixtures'
import type { WebSocketStatus } from '@hocuspocus/provider'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

// WebSocketStatus is an enum: cast the literal instead of importing the provider at runtime
const CONNECTED = 'connected' as WebSocketStatus

const users: CollaborativeUser[] = [
  { pid: 1, name: 'Ada Lovelace', color: '#ce5534', profile_picture: imageFixture(1) },
  { pid: 2, name: 'Alan Turing', color: '#1d727c', profile_picture: imageFixture(2) },
  { pid: 3, name: 'Grace Hopper', color: '#5b7bd5', profile_picture: imageFixture(3) },
]

/**
 * Status bar of the collaborative editor once synced: the users currently
 * editing the document (only while online and connected).
 */
const meta = {
  title: 'Base/Form/TextEditor/Status/TipTapCollaborativeConnectedStatus',
  component: TipTapCollaborativeConnectedStatus,
  args: { users, status: CONNECTED, onlineAndConnected: true },
  argTypes: {
    status: {
      control: 'inline-radio',
      options: ['connecting', 'connected', 'disconnected', 'offline'],
    },
  },
} satisfies Meta<typeof TipTapCollaborativeConnectedStatus>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const SingleUser: Story = {
  args: { users: users.slice(0, 1) },
}

/** Not connected: the user list is hidden. */
export const Disconnected: Story = {
  args: { status: 'disconnected' as WebSocketStatus, onlineAndConnected: false },
}
