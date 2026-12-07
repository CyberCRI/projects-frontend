<script setup lang="ts">
import { getUsersRecommendationsForUser } from '~/api/v2/recommendations.service'
import HomeCardPreview from '~/components/home/Connected/HomeCardPreview.vue'
import { factoryPagination } from '~/skeletons/base.skeletons'
import UserPreview from '~/components/cards/UserPreview.vue'
import FetchLoader from '~/components/base/FetchLoader.vue'
import { userSkeleton } from '~/skeletons/user.skeletons'

const props = withDefaults(
  defineProps<{
    limit?: number
  }>(),
  {
    limit: 3,
  }
)

const organizationCode = useOrganizationCode()

const { status, data: users } = getUsersRecommendationsForUser(organizationCode, {
  paginationConfig: {
    limit: props.limit,
  },
  query: {
    modules: 'none',
  },
  default: () => factoryPagination(userSkeleton, props.limit),
})
</script>

<template>
  <HomeCardPreview
    v-if="users.length"
    :title="$t('home.cards.profiles')"
    :help="$t('home.cards.profiles-help')"
    :see-more="{ name: 'UserRecommendationPage' }"
    :show-mode="false"
  >
    <FetchLoader :status="status" skeleton only-error>
      <ul class="list-container">
        <UserPreview v-for="user in users" :key="user.id" :user="user" class="user shadow-drop" />
      </ul>
    </FetchLoader>
  </HomeCardPreview>
</template>

<style lang="scss" scoped>
.user {
  border: 0;
  width: 100%;

  :deep(.card-container) {
    width: 100%;
  }
}
</style>
