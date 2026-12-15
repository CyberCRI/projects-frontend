import ProjectRecommendationList from './ProjectRecommendationList.vue'
import { translatedProjectsFixture } from '~~/.storybook/mocks/search'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

const projects = translatedProjectsFixture(4).map((project, i) => ({
  ...project,
  isFeatured: i < 2,
}))

/** Recommended projects with a "Discover more projects" button. */
const meta = {
  title: 'Search/Recommendations/ProjectRecommendationList',
  component: ProjectRecommendationList,
  args: { projects },
  decorators: [() => ({ template: '<div style="max-width: 400px"><story /></div>' })],
} satisfies Meta<typeof ProjectRecommendationList>

export default meta
type Story = StoryObj<typeof meta>

/** Two featured projects, then two recommended ones (as in RecommendationBlock). */
export const Default: Story = {}

export const SingleProject: Story = {
  args: { projects: projects.slice(2, 3) },
}

export const Empty: Story = {
  args: { projects: [] },
}
