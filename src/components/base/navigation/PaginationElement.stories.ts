import IconImage from '~/components/base/media/IconImage.vue'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import PaginationElement from './PaginationElement.vue'
import { emitsArgs } from '~~/.storybook/utils'

/** Round button used by `PaginationButtonsV2` for page numbers and arrows (default slot). */
const meta = {
  title: 'Base/Navigation/PaginationElement',
  component: PaginationElement,
  args: { ...emitsArgs('click') },
  parameters: { layout: 'centered' },
  render: (args) => ({
    components: { PaginationElement, IconImage },
    setup: () => ({ args }),
    template: '<PaginationElement v-bind="args">3</PaginationElement>',
  }),
} satisfies Meta<typeof PaginationElement>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** `current` class: highlighted page. */
export const Current: Story = {
  render: (args) => ({
    components: { PaginationElement, IconImage },
    setup: () => ({ args }),
    template: '<PaginationElement v-bind="args" class="current">3</PaginationElement>',
  }),
}

export const WithIcon: Story = {
  render: (args) => ({
    components: { PaginationElement, IconImage },
    setup: () => ({ args }),
    template:
      '<PaginationElement v-bind="args"><IconImage name="ChevronRight" /></PaginationElement>',
  }),
}

/** A row of elements, as in the pagination. */
export const Row: Story = {
  render: (args) => ({
    components: { PaginationElement, IconImage },
    setup: () => ({ args }),
    template: `
      <div style="display: flex; gap: 4px">
        <PaginationElement v-bind="args"><IconImage name="ChevronLeft" /></PaginationElement>
        <PaginationElement v-bind="args">1</PaginationElement>
        <PaginationElement v-bind="args" class="current">2</PaginationElement>
        <PaginationElement v-bind="args">3</PaginationElement>
        <PaginationElement v-bind="args"><IconImage name="ChevronRight" /></PaginationElement>
      </div>`,
  }),
}
