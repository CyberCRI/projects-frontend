<script setup lang="ts">
import { getGroupsRecommendationsForUser } from '~/api/v2/recommendations.service'
import HomeCardPreview from '~/components/home/Connected/HomeCardPreview.vue'
import { factoryPagination } from '~/skeletons/base.skeletons'
import FetchLoader from '~/components/base/FetchLoader.vue'
import { groupSkeleton } from '~/skeletons/group.skeletons'
import GroupCard from '~/components/group/GroupCard.vue'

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
    :title="$t('home.cards.groups')"
    :see-more="{ name: 'Groups' }"
    :show-mode="false"
  >
    <FetchLoader :status="status" skeleton only-error>
      <div class="list-container list-divider">
        <GroupCard
          v-for="group in groups"
          :key="group.id"
          :group="group"
          class="group"
          mode="list"
        />
      </div>
    </FetchLoader>
  </HomeCardPreview>
</template>

<style lang="scss" scoped>
.group {
  border: 0;
}
</style>
