import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import ProjectLogo from './ProjectLogo.vue'

/** The "Projects" brand logo (inline SVG, 143×43). */
const meta = {
  title: 'Base/Media/ProjectLogo',
  component: ProjectLogo,
  parameters: { layout: 'centered' },
} satisfies Meta<typeof ProjectLogo>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** The SVG has a viewBox, so it scales with the width given by the parent. */
export const Large: Story = {
  render: () => ({
    components: { ProjectLogo },
    template: '<ProjectLogo style="width: 430px; height: auto" />',
  }),
}
