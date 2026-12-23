import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import DynamicGrid from './DynamicGrid.vue'

/**
 * Grid whose column width is measured from its first child (`card` mode);
 * `list` mode stacks the children.
 */
const meta = {
  title: 'Base/DynamicGrid',
  component: DynamicGrid,
  args: { minGap: 24, mode: 'card' },
  argTypes: {
    mode: { control: 'inline-radio', options: ['card', 'list'] },
  },
  render: (args) => ({
    components: { DynamicGrid },
    setup: () => ({ args }),
    template: `
      <DynamicGrid v-bind="args">
        <div
          v-for="i in 9"
          :key="i"
          style="width: 200px; height: 120px; display: flex; align-items: center; justify-content: center; border: 1px solid #1d727c; border-radius: 8px"
        >
          Item {{ i }}
        </div>
      </DynamicGrid>`,
  }),
} satisfies Meta<typeof DynamicGrid>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const NoGap: Story = {
  args: { minGap: 0 },
}

export const ListMode: Story = {
  args: { mode: 'list' },
}
