import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import LoaderComplex from './LoaderComplex.vue'

/** Large animated loader (wave + badge with flashing dots). Used by `LpiLoader type="complex"`. */
const meta = {
  title: 'Base/Loader/LoaderComplex',
  component: LoaderComplex,
  parameters: { layout: 'centered' },
} satisfies Meta<typeof LoaderComplex>

export default meta
type Story = StoryObj<typeof meta>

/** No label: translated "Loading". */
export const Default: Story = {}

export const CustomLabel: Story = {
  args: { label: 'Uploading your pictures' },
}
