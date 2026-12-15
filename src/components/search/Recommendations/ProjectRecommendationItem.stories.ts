import ProjectRecommendationItem from './ProjectRecommendationItem.vue'
import { translateProject } from 'shared-projects-frontend/translate'
import { projectFixture } from '~~/.storybook/mocks/search'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import type { Component, ConcreteComponent } from 'vue'

const recommended = (id: number, isFeatured = false, title?: string) => ({
  ...translateProject(projectFixture(id, title ? { title } : {}), 'en'),
  isFeatured,
})

// `generic=""` on the component's <script setup> breaks its inferred type: type the args explicitly
type StoryArgs = { project: ReturnType<typeof recommended> }

/** One project of the recommendations block (an `<li>`, shown inside a `<ul>`). */
const meta: Meta<StoryArgs> = {
  title: 'Search/Recommendations/ProjectRecommendationItem',
  component: ProjectRecommendationItem as unknown as ConcreteComponent<StoryArgs>,
  args: { project: recommended(1) },
  render: (args) => ({
    components: { ProjectRecommendationItem: ProjectRecommendationItem as unknown as Component },
    setup: () => ({ args }),
    template: `
      <ul style="max-width: 400px; list-style: none; padding: 0">
        <ProjectRecommendationItem v-bind="args" />
      </ul>`,
  }),
}

export default meta
type Story = StoryObj<StoryArgs>

export const Default: Story = {}

/** Featured projects of the organization get a translated "(Featured)" mention. */
export const Featured: Story = {
  args: { project: recommended(2, true) },
}

export const LongTitle: Story = {
  args: {
    project: recommended(
      3,
      true,
      'Open data for schools: a collaborative platform to share teaching resources across the region'
    ),
  },
}
