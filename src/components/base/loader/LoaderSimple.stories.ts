import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import LoaderSimple from './LoaderSimple.vue'

/** Small spinning loader (50×50 SVG). Used by `LpiLoader type="simple"` and in buttons. */
const meta = {
  title: 'Base/Loader/LoaderSimple',
  component: LoaderSimple,
  parameters: { layout: 'centered' },
} satisfies Meta<typeof LoaderSimple>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** The SVG scales with the CSS width/height given by the parent. */
export const Sizes: Story = {
  render: () => ({
    components: { LoaderSimple },
    template: `
      <div style="display: flex; gap: 1.5rem; align-items: center">
        <LoaderSimple style="width: 16px; height: 16px" />
        <LoaderSimple />
        <LoaderSimple style="width: 100px; height: 100px" />
      </div>`,
  }),
}
