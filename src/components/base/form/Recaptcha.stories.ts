import { emitsArgs, vModelRender } from '~~/.storybook/utils'
import { errorsFixture } from '~~/.storybook/mocks/fixtures'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import Recaptcha from './Recaptcha.vue'

/**
 * Google reCAPTCHA v2 widget. In Storybook `window.grecaptcha` is replaced by a
 * fake widget: tick the box to get a fake token (shown in `modelValue`).
 */
const meta = {
  title: 'Base/Form/Recaptcha',
  component: Recaptcha,
  render: vModelRender(Recaptcha),
  args: {
    modelValue: '',
    ...emitsArgs('update:modelValue'),
  },
  beforeEach() {
    const original = window.grecaptcha
    window.grecaptcha = {
      render(container: HTMLElement, params: ReCaptchaV2.Parameters) {
        container.innerHTML = `
          <label style="display: inline-flex; gap: .75rem; align-items: center; padding: 1rem 1.5rem;
                        border: 1px solid #d3d3d3; border-radius: 3px; background: #f9f9f9; font-family: sans-serif">
            <input type="checkbox" style="width: 24px; height: 24px" /> I'm not a robot
            <small style="margin-left: 2rem; color: #999">fake reCAPTCHA</small>
          </label>`
        container.querySelector('input').addEventListener('change', (e) => {
          const checked = (e.target as HTMLInputElement).checked
          if (checked) params.callback?.('fake-recaptcha-token')
          else params['expired-callback']?.()
        })
        return 0
      },
      reset: () => {},
      getResponse: () => '',
      execute: () => {},
    } as unknown as typeof window.grecaptcha
    return () => {
      window.grecaptcha = original
    }
  },
} satisfies Meta<typeof Recaptcha>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithErrors: Story = {
  args: { errors: errorsFixture('Please confirm you are not a robot.') },
}
