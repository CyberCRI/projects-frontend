import { longText, shortText } from '~~/.storybook/mocks/fixtures'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import { emitsArgs } from '~~/.storybook/utils'
import AccordionItem from './AccordionItem.vue'

/** Collapsible section: click the header to toggle the body (emits `is-active`). */
const meta = {
  title: 'Base/AccordionItem',
  component: AccordionItem,
  args: { ...emitsArgs('is-active') },
  render: (args) => ({
    components: { AccordionItem },
    setup: () => ({ args, shortText }),
    template: `
      <AccordionItem v-bind="args">
        <template #header><strong>What is a project?</strong></template>
        <p>{{ shortText }}</p>
      </AccordionItem>`,
  }),
} satisfies Meta<typeof AccordionItem>

export default meta
type Story = StoryObj<typeof meta>

/** Collapsed (initial state). */
export const Default: Story = {}

export const Opened: Story = {
  play: async ({ canvasElement }) => {
    ;(canvasElement.querySelector('.accordion .header') as HTMLElement).click()
  },
}

export const LongContent: Story = {
  render: (args) => ({
    components: { AccordionItem },
    setup: () => ({ args, longText }),
    template: `
      <AccordionItem v-bind="args">
        <template #header><strong>Terms and conditions</strong></template>
        <p v-for="i in 3" :key="i">{{ longText }}</p>
      </AccordionItem>`,
  }),
  play: Opened.play,
}

/** Several items stacked, each one toggles independently. */
export const Stacked: Story = {
  render: (args) => ({
    components: { AccordionItem },
    setup: () => ({ args, shortText }),
    template: `
      <div>
        <AccordionItem v-for="title in ['Goals', 'Team', 'Resources']" :key="title" v-bind="args">
          <template #header><strong>{{ title }}</strong></template>
          <p>{{ shortText }}</p>
        </AccordionItem>
      </div>`,
  }),
}
