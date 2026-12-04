<script setup lang="ts">
import { getProjectsRecommendationsForUser } from '~/api/v2/recommendations.service'
import HomeCardPreview from '~/components/home/Connected/HomeCardPreview.vue'
import ProjectPreview from '~/components/cards/ProjectPreview.vue'
import { projectSkeleton } from '~/skeletons/project.skeletons'
import { factoryPagination } from '~/skeletons/base.skeletons'
import FetchLoader from '~/components/base/FetchLoader.vue'

const props = withDefaults(
  defineProps<{
    limit?: number
  }>(),
  {
    limit: 3,
  }
)

const organizationCode = useOrganizationCode()

const { status, data: projects } = getProjectsRecommendationsForUser(organizationCode, {
  paginationConfig: {
    limit: props.limit,
  },
  default: () => factoryPagination(projectSkeleton, props.limit),
})
</script>

<template>
  <HomeCardPreview
    v-if="projects.length"
    :title="$t('home.cards.projects')"
    :help="$t('home.cards.projects-help')"
    :see-more="{ name: 'ProjectRecommendationPage' }"
    :show-mode="false"
  >
    <FetchLoader :status="status" skeleton only-error>
      <ul class="list-container">
        <ProjectPreview
          v-for="project in projects"
          :key="project.id"
          :project="project"
          class="project"
        />
      </ul>
    </FetchLoader>
  </HomeCardPreview>
</template>

<style lang="scss" scoped>
.project {
  border: 0;
}
</style>
