import LpiButton from '~/components/base/button/LpiButton.vue'
import TextInput from '~/components/base/form/TextInput.vue'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import { emitsArgs } from '~~/.storybook/utils'
import FormPanel from './FormPanel.vue'

/** Form layout with a cancel / confirm footer. */
const meta = {
  title: 'Base/FormPanel',
  component: FormPanel,
  args: {
    noFooter: false,
    confirmActionDisabled: false,
    asyncing: false,
    showCancel: true,
    isFormEqual: false,
    ...emitsArgs('close', 'confirm'),
  },
  render: (args) => ({
    components: { FormPanel, TextInput, LpiButton },
    setup: () => ({ args }),
    template: `
      <FormPanel v-bind="args">
        <TextInput label="Project title" model-value="Ocean clean-up" />
      </FormPanel>`,
  }),
} satisfies Meta<typeof FormPanel>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const CustomConfirmLabel: Story = {
  args: { confirmActionName: 'Save' },
}

export const ConfirmDisabled: Story = {
  args: { confirmActionDisabled: true },
}

/** Saving: buttons disabled, loader icon on confirm. */
export const Asyncing: Story = {
  args: { asyncing: true },
}

/** Confirming an unmodified form shows a warning (10 s) instead of emitting `confirm`. */
export const UnmodifiedForm: Story = {
  args: { isFormEqual: true },
  play: async ({ canvasElement }) => {
    ;(canvasElement.querySelector('[data-test="confirm-button"]') as HTMLElement).click()
  },
}

export const WithoutCancel: Story = {
  args: { showCancel: false },
}

export const NoFooter: Story = {
  args: { noFooter: true },
}

/** Extra button between cancel and confirm (`footer-extra` slot). */
export const FooterExtra: Story = {
  render: (args) => ({
    components: { FormPanel, TextInput, LpiButton },
    setup: () => ({ args }),
    template: `
      <FormPanel v-bind="args">
        <TextInput label="Project title" model-value="Ocean clean-up" />
        <template #footer-extra><LpiButton label="Save as draft" secondary /></template>
      </FormPanel>`,
  }),
}
