import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import LpiLoader from './LpiLoader.vue'

/** Switches between `LoaderSimple` and `LoaderComplex`. */
const meta = {
  title: 'Base/Loader/LpiLoader',
  component: LpiLoader,
  parameters: { layout: 'centered' },
  args: { type: 'simple' },
  argTypes: {
    type: { control: 'inline-radio', options: ['simple', 'complex'] },
  },
} satisfies Meta<typeof LpiLoader>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Complex: Story = {
  args: { type: 'complex' },
}
