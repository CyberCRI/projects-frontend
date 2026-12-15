import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import { shortText } from '~~/.storybook/mocks/fixtures'
import { emitsArgs } from '~~/.storybook/utils'
import DialogModal from './DialogModal.vue'

/**
 * `BaseModal` with a header, a body and a cancel / confirm footer.
 * `submit` is not emitted while `disabled` or `asyncing`.
 */
const meta = {
  title: 'Base/Modal/DialogModal',
  component: DialogModal,
  args: { ...emitsArgs('close', 'submit') },
  parameters: {
    layout: 'fullscreen',
    // the modal is teleported to <body>: isolate each story in its own iframe on the Docs page
    docs: { story: { inline: false, height: '500px' } },
  },
  render: (args) => ({
    components: { DialogModal },
    setup: () => ({ args, shortText }),
    template: `
      <DialogModal v-bind="args">
        <template #header>Rename the project</template>
        <template #body><p>{{ shortText }}</p></template>
      </DialogModal>`,
  }),
} satisfies Meta<typeof DialogModal>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Small: Story = {
  args: { isSmall: true },
}

export const CustomLabels: Story = {
  args: { confirmButtonLabel: 'Rename', cancelButtonLabel: 'Keep current name' },
}

/** Request in progress: both buttons disabled, loader on the confirm button. */
export const Asyncing: Story = {
  args: { asyncing: true },
}

/** Confirm disabled (e.g. invalid form). */
export const Disabled: Story = {
  args: { disabled: true },
}

export const NoSecondButton: Story = {
  args: { noSecondButton: true, cancelButtonLabel: 'Close' },
}

export const NoFooter: Story = {
  args: { noFooter: true },
}

export const WithExtraButtons: Story = {
  render: (args) => ({
    components: { DialogModal },
    setup: () => ({ args, shortText }),
    template: `
      <DialogModal v-bind="args">
        <template #header>Rename the project</template>
        <template #body><p>{{ shortText }}</p></template>
        <template #extra-buttons><button type="button">Preview</button></template>
      </DialogModal>`,
  }),
}
