import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import SkeletonComponent from './SkeletonComponent.vue'

/** Animated placeholder block; size and radius are plain CSS values. */
const meta = {
  title: 'Base/Loader/SkeletonComponent',
  component: SkeletonComponent,
  args: { width: '200px', height: '20px' },
} satisfies Meta<typeof SkeletonComponent>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Circle: Story = {
  args: { width: '64px', height: '64px', borderRadius: '50%' },
}

/** Rendered as an inline `<span>` instead of a `<div>`. */
export const AsSpan: Story = {
  args: { tag: 'span', width: '120px', height: '1em' },
  render: (args) => ({
    components: { SkeletonComponent },
    setup: () => ({ args }),
    template: `<p>Posted by <SkeletonComponent v-bind="args" style="display: inline-block; vertical-align: middle" /> yesterday.</p>`,
  }),
}

/** A typical card placeholder (avatar + text lines), like the app's skeleton screens. */
export const CardPlaceholder: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    components: { SkeletonComponent },
    template: `
      <div style="display: flex; gap: 1rem; align-items: flex-start; max-width: 400px">
        <SkeletonComponent width="56px" height="56px" border-radius="50%" />
        <div style="display: flex; flex-direction: column; gap: .5rem; flex: 1">
          <SkeletonComponent width="60%" height="18px" />
          <SkeletonComponent width="100%" height="12px" />
          <SkeletonComponent width="85%" height="12px" />
        </div>
      </div>`,
  }),
}
