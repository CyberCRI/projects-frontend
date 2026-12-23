import ProjectRecommendationItem from './ProjectRecommendationItem.vue'
import { translatedProjectsFixture } from '~~/.storybook/mocks/search'
import BaseRecommendationList from './BaseRecommendationList.vue'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import type { Component, ConcreteComponent } from 'vue'
import type { RouteLocationRaw } from 'vue-router'

// BaseRecommendationList is generic (`generic="T extends any[]"`): args are typed explicitly
type StoryArgs = {
  recomendations: unknown[]
  to: RouteLocationRaw
  moreLabel?: string
}

/**
 * Layout shared by the project and user recommendation lists: the items go in
 * the default slot (shown only when `recomendations` is not empty), followed by
 * a "more" button.
 */
const meta: Meta<StoryArgs> = {
  title: 'Search/Recommendations/BaseRecommendationList',
  component: BaseRecommendationList as unknown as ConcreteComponent<StoryArgs>,
  args: {
    recomendations: translatedProjectsFixture(3),
    to: { name: 'ProjectRecommendationPage' },
    moreLabel: 'Discover more projects',
  },
  render: (args) => ({
    // ProjectRecommendationItem's `generic=""` breaks its inferred type
    components: {
      BaseRecommendationList,
      ProjectRecommendationItem: ProjectRecommendationItem as unknown as Component,
    },
    setup: () => ({ args }),
    template: `
      <BaseRecommendationList v-bind="args">
        <ProjectRecommendationItem v-for="project in args.recomendations" :key="project.id" :project="project" />
      </BaseRecommendationList>`,
  }),
  decorators: [() => ({ template: '<div style="max-width: 400px"><story /></div>' })],
}

export default meta
type Story = StoryObj<StoryArgs>

export const Default: Story = {}

/** No recommendation: the translated empty label replaces the list. */
export const Empty: Story = {
  args: { recomendations: [] },
}
