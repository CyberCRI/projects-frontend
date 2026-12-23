import { errorsFixture } from '~~/.storybook/mocks/fixtures'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import Field from './Field.vue'

/** Form field wrapper: label, help, bottom text and errors around any input (default slot). */
const meta = {
  title: 'Base/Form/Field',
  component: Field,
  args: {
    label: 'Project title',
  },
  render: (args) => ({
    components: { Field },
    setup: () => ({ args }),
    template: `
      <Field v-bind="args">
        <input type="text" placeholder="Any input goes in the default slot" style="width: 100%; padding: .5rem" />
      </Field>`,
  }),
} satisfies Meta<typeof Field>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** `required` appends " *" to the label. */
export const Required: Story = {
  args: { required: true },
}

export const WithHelp: Story = {
  args: { help: 'Shown on the project card and in search results.' },
}

export const WithBottomText: Story = {
  args: { bottomText: 'Max. 50 characters' },
}

export const WithErrors: Story = {
  args: { errors: errorsFixture('This field is required.', 'Must be at least 3 characters.') },
}

export const BigInput: Story = {
  args: { bigInput: true },
}

export const Disabled: Story = {
  args: { disabled: true },
}

/** `help` and `in-label` slots. */
export const CustomSlots: Story = {
  render: (args) => ({
    components: { Field },
    setup: () => ({ args }),
    template: `
      <Field v-bind="args">
        <template #in-label><span style="margin-left: .5rem; color: var(--salmon)">(beta)</span></template>
        <template #help>Help with <a href="#">a link</a>.</template>
        <input type="text" style="width: 100%; padding: .5rem" />
      </Field>`,
  }),
}
