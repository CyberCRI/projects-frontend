<script setup lang="ts">
import { getGroupsRecommendationsForUser } from '~/api/v2/recommendations.service'
import type { QueryFilterGroup } from 'shared-projects-frontend/models'
import { factoryPagination } from '~/skeletons/base.skeletons'
import { groupSkeleton } from '~/skeletons/group.skeletons'
import Recommendation from '~/layouts/Recommendation.vue'

const organizationCode = useOrganizationCode()
const { query } = useQuery<QueryFilterGroup>()

const {
  status,
  data: groups,
  pagination,
} = getGroupsRecommendationsForUser(organizationCode, {
  query,
  default: () => factoryPagination(groupSkeleton),
})
</script>

<template>
  <Recommendation :title="$t('home.cards.groups')" :notice="$t('home.cards.groups-help')">
    <template #filters>
      <ListFilter v-model="query.search" :pagination="pagination" :auto-fusion="false" />
    </template>

    <FetchLoader :status="status" skeleton only-error>
      <div class="list-container gap-8">
        <GroupPreview
          v-for="group in groups"
          :key="group.id"
          :group="group"
          class="group shadow-drop"
        />
      </div>
      <NothingHere v-if="groups.length === 0" class="m-auto" />
      <PaginationButtonsV2 :pagination="pagination" />
    </FetchLoader>
  </Recommendation>
</template>

<style lang="scss" scoped>
.group {
  border: 0;
  width: 100%;

  :deep(.card-container) {
    width: 100%;
  }
}
</style>
