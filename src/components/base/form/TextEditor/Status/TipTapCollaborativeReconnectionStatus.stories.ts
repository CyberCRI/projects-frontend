import TipTapCollaborativeReconnectionStatus from './TipTapCollaborativeReconnectionStatus.vue'
import type { WebSocketStatus } from '@hocuspocus/provider'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

/**
 * Status bar of the collaborative editor when the connection is lost. Once the
 * grace period is over (`disconnectionGrace` false) the editor is locked.
 */
const meta = {
  title: 'Base/Form/TextEditor/Status/TipTapCollaborativeReconnectionStatus',
  component: TipTapCollaborativeReconnectionStatus,
  args: {
    disconnectionGrace: true,
    // WebSocketStatus is an enum: cast the literal instead of importing the provider at runtime
    status: 'connecting' as WebSocketStatus,
    online: true,
  },
  argTypes: {
    status: {
      control: 'inline-radio',
      options: ['connecting', 'connected', 'disconnected', 'offline'],
    },
  },
} satisfies Meta<typeof TipTapCollaborativeReconnectionStatus>

export default meta
type Story = StoryObj<typeof meta>

/** Online, reconnecting to the server. */
export const Default: Story = {}

export const Disconnected: Story = {
  args: { status: 'disconnected' as WebSocketStatus },
}

/** The browser is offline. */
export const Offline: Story = {
  args: { online: false, status: 'offline' },
}

/** Grace period over: the editor is locked. */
export const Frozen: Story = {
  args: { status: 'disconnected' as WebSocketStatus, disconnectionGrace: false },
}
