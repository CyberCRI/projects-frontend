import { errorsFixture } from '~~/.storybook/mocks/fixtures'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import FieldErrors from './FieldErrors.vue'

const meta = {
  title: 'Base/Form/FieldErrors',
  component: FieldErrors,
  args: {
    errors: errorsFixture('This field is required.'),
  },
} satisfies Meta<typeof FieldErrors>

export default meta
type Story = StoryObj<typeof meta>

export const SingleError: Story = {}

export const MultipleErrors: Story = {
  args: {
    errors: errorsFixture('This field is required.', 'The maximum length allowed is 50.'),
  },
}

export const NoError: Story = {
  args: { errors: [] },
}
