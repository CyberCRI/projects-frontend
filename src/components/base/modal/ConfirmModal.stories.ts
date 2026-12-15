import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import { emitsArgs } from '~~/.storybook/utils'
import ConfirmModal from './ConfirmModal.vue'

/**
 * Yes / no confirmation built on `DialogModal`. Button labels default to the
 * translated "Yes" / "No". Extra attributes (`is-small`, `disabled`...) are passed to `DialogModal`.
 */
const meta = {
  title: 'Base/Modal/ConfirmModal',
  component: ConfirmModal,
  args: {
    title: 'Delete this project?',
    content: 'This action cannot be undone. All the project data will be lost.',
    ...emitsArgs('cancel', 'confirm'),
  },
  parameters: {
    layout: 'fullscreen',
    // the modal is teleported to <body>: isolate each story in its own iframe on the Docs page
    docs: { story: { inline: false, height: '400px' } },
  },
} satisfies Meta<typeof ConfirmModal>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const CustomLabels: Story = {
  args: { confirmButtonLabel: 'Delete', cancelButtonLabel: 'Keep it' },
}

/** Request in progress after confirming. */
export const Asyncing: Story = {
  args: { asyncing: true },
}

/** Information only: a single button that dismisses the modal. */
export const SingleButton: Story = {
  args: {
    title: 'Project deleted',
    content: 'The project has been deleted.',
    noSecondButton: true,
    cancelButtonLabel: 'OK',
  },
}

/** The default slot replaces `content`. */
export const WithSlotContent: Story = {
  render: (args) => ({
    components: { ConfirmModal },
    setup: () => ({ args }),
    template: `
      <ConfirmModal v-bind="args">
        <p>You are about to remove <strong>Ada Lovelace</strong> from <em>Ocean clean-up</em>.</p>
      </ConfirmModal>`,
  }),
}
