import { withAnonymousUser, withConnectedUser } from '~~/.storybook/mocks/stores'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import NeedLoginToolTip from './NeedLoginToolTip.vue'
import LpiButton from './button/LpiButton.vue'

/**
 * Wraps an action that requires a logged-in user. For anonymous visitors,
 * clicking the (disabled) action opens a tooltip with a login button; the
 * slot receives `needLogin`. For connected users the tooltip is disabled.
 */
const meta = {
  title: 'Base/NeedLoginToolTip',
  component: NeedLoginToolTip,
  render: () => ({
    components: { NeedLoginToolTip, LpiButton },
    template: `
      <NeedLoginToolTip>
        <template #default="{ needLogin }">
          <LpiButton :disabled="needLogin" secondary btn-icon="EmailOutline" label="Ask for mentorship" />
        </template>
      </NeedLoginToolTip>`,
  }),
  parameters: { layout: 'centered' },
  // leave room for the tooltip above the trigger
  decorators: [() => ({ template: '<div style="padding: 10rem 6rem 2rem"><story /></div>' })],
} satisfies Meta<typeof NeedLoginToolTip>

export default meta
type Story = StoryObj<typeof meta>

/** Anonymous visitor: the action is disabled; click around it to show the tooltip. */
export const Default: Story = {
  decorators: [withAnonymousUser()],
}

/** Anonymous visitor, tooltip opened (via a play function). */
export const LoginTipOpened: Story = {
  decorators: [withAnonymousUser()],
  play: async ({ canvasElement }) => {
    // the button is disabled: click the Popper trigger wrapper around it
    const button = await within(canvasElement).findByRole('button')
    await userEvent.click(button.parentElement as HTMLElement)
    await waitFor(() => expect(canvasElement.querySelector('.popper')).toBeVisible())
  },
}

/** Connected user: the action is enabled and no tooltip is shown. */
export const Connected: Story = {
  decorators: [withConnectedUser()],
}
