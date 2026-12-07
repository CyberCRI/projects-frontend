<script setup lang="ts">
import { getGroupsRecommendationsForUser } from '~/api/v2/recommendations.service'
import HomeCardPreview from '~/components/home/Connected/HomeCardPreview.vue'
import GroupPreview from '~/components/cards/GroupPreview.vue'
import { factoryPagination } from '~/skeletons/base.skeletons'
import FetchLoader from '~/components/base/FetchLoader.vue'
import { groupSkeleton } from '~/skeletons/group.skeletons'

const props = withDefaults(
  defineProps<{
    limit?: number
  }>(),
  {
    limit: 3,
  }
)

const organizationCode = useOrganizationCode()

const { status, data: groups } = getGroupsRecommendationsForUser(organizationCode, {
  paginationConfig: {
    limit: props.limit,
  },
  default: () => factoryPagination(groupSkeleton, props.limit),
})
</script>

<template>
  <HomeCardPreview
    v-if="groups.length"
    :title="$t('home.cards.groups')"
    :help="$t('home.cards.groups-help')"
    :see-more="{ name: 'GroupRecommendationPage' }"
    :show-mode="false"
  >
    <FetchLoader :status="status" skeleton only-error>
      <div class="list-container">
        <GroupPreview
          v-for="group in groups"
          :key="group.id"
          :group="group"
          class="group shadow-drop"
        />
      </div>
    </FetchLoader>
  </HomeCardPreview>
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
