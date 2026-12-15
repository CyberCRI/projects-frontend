import TipTapCollaborativeConnectingStatus from './TipTapCollaborativeConnectingStatus.vue'
import type { WebSocketStatus } from '@hocuspocus/provider'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import { emitsArgs } from '~~/.storybook/utils'

/**
 * Shown by the collaborative editor until the first sync. After a timeout it
 * offers to edit alone (emits `do-fallback-edit` once the risk is acknowledged).
 */
const meta = {
  title: 'Base/Form/TextEditor/Status/TipTapCollaborativeConnectingStatus',
  component: TipTapCollaborativeConnectingStatus,
  args: {
    cnxTimedout: false,
    // WebSocketStatus is an enum: cast the literal instead of importing the provider at runtime
    status: 'connecting' as WebSocketStatus,
    ...emitsArgs('do-fallback-edit'),
  },
  argTypes: {
    status: {
      control: 'inline-radio',
      options: ['connecting', 'connected', 'disconnected', 'offline'],
    },
  },
} satisfies Meta<typeof TipTapCollaborativeConnectingStatus>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Offline: Story = {
  args: { status: 'offline' },
}

/** The server could not be reached in time: fallback to solo editing. */
export const TimedOut: Story = {
  args: { cnxTimedout: true },
}
