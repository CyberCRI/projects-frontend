<script setup lang="ts">
import PaginationButtonsV2 from '~/components/base/navigation/PaginationButtonsV2.vue'
import { getProjectsRecommendationsForUser } from '~/api/v2/recommendations.service'
import type { QueryFilterProject } from 'shared-projects-frontend/models'
import ProjectPreview from '~/components/cards/ProjectPreview.vue'
import { projectSkeleton } from '~/skeletons/project.skeletons'
import { factoryPagination } from '~/skeletons/base.skeletons'
import NothingHere from '~/components/base/NothingHere.vue'
import Recommendation from '~/layouts/Recommendation.vue'

const organizationCode = useOrganizationCode()

const { query } = useQuery<QueryFilterProject>()

const { status, data, pagination } = getProjectsRecommendationsForUser(organizationCode, {
  query,
  default: () => factoryPagination(projectSkeleton),
})
</script>

<template>
  <Recommendation :title="$t('home.cards.projects')" :notice="$t('home.cards.projects-help')">
    <template #filters>
      <ListFilter v-model="query.search" :pagination="pagination" :auto-fusion="false" />
    </template>

    <FetchLoader :status="status" only-error skeleton>
      <div class="list-container gap-8">
        <ProjectPreview v-for="project in data" :key="project.id" :project="project" />
        <NothingHere v-if="data.length === 0" class="m-auto" />
      </div>

      <PaginationButtonsV2 :pagination="pagination" />
    </FetchLoader>
  </Recommendation>
</template>

<style lang="scss" scoped>
@use '~/design/scss/variables';
</style>
