import { emitsArgs, vModelRender } from '~~/.storybook/utils'
import { errorsFixture } from '~~/.storybook/mocks/fixtures'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import TextInput from './TextInput.vue'

/**
 * Reference story for v-model components: `vModelRender` keeps the
 * `modelValue` control in sync with what is typed.
 */
const meta = {
  title: 'Base/Form/TextInput',
  component: TextInput,
  render: vModelRender(TextInput),
  args: {
    modelValue: '',
    label: 'Project title',
    placeholder: 'My awesome project',
    ...emitsArgs('update:modelValue', 'enter', 'focus', 'blur', 'change'),
  },
  argTypes: {
    inputType: { control: 'select', options: ['text', 'textarea', 'email', 'password', 'number'] },
  },
} satisfies Meta<typeof TextInput>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Filled: Story = {
  args: { modelValue: 'Ocean clean-up' },
}

export const WithHelpAndBottomText: Story = {
  args: { help: 'Shown on the project card', bottomText: 'Max. 50 characters' },
}

export const Required: Story = {
  args: { required: true },
}

export const WithErrors: Story = {
  args: { errors: errorsFixture('This field is required.') },
}

export const MaxLength: Story = {
  args: { modelValue: 'Ocean', maxLength: 50 },
}

export const Textarea: Story = {
  args: { inputType: 'textarea', rows: 5, label: 'Description' },
}

export const Disabled: Story = {
  args: { modelValue: 'Read only', disabled: true },
}
