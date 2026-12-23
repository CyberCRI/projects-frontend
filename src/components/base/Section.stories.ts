import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import { longText } from '~~/.storybook/mocks/fixtures'
import Section from './Section.vue'

/** Bordered box with a title (or a `label` slot) and free content. */
const meta = {
  title: 'Base/Section',
  component: Section,
  args: { title: 'Goals' },
  render: (args) => ({
    components: { Section },
    setup: () => ({ args, longText }),
    template: '<Section v-bind="args"><p>{{ longText }}</p></Section>',
  }),
} satisfies Meta<typeof Section>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** Custom title markup through the `label` slot. */
export const CustomLabel: Story = {
  render: (args) => ({
    components: { Section },
    setup: () => ({ args, longText }),
    template: `
      <Section v-bind="args">
        <template #label>Goals <small style="font-weight: 400">(3 completed)</small></template>
        <p>{{ longText }}</p>
      </Section>`,
  }),
}

export const Empty: Story = {
  render: (args) => ({
    components: { Section },
    setup: () => ({ args }),
    template: '<Section v-bind="args" />',
  }),
}
