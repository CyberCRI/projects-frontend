<script setup lang="ts">
import UserRecommendationItem from '~/components/search/Recommendations/UserRecommendationItem.vue'
import { getUsersRecommendationsForUser } from '~/api/v2/recommendations.service'
import HomeCardPreview from '~/components/home/Connected/HomeCardPreview.vue'
import { factoryPagination } from '~/skeletons/base.skeletons'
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
    ordering: '?',
  },
  default: () => factoryPagination(userSkeleton, props.limit),
})
</script>

<template>
  <HomeCardPreview
    :title="$t('home.cards.user-recomendation')"
    :see-more="{ name: 'UserRecommendationPage' }"
    :show-mode="false"
  >
    <FetchLoader :status="status" skeleton only-error>
      <ul class="list-container">
        <UserRecommendationItem v-for="user in users" :key="user.id" :user="user" />
      </ul>
    </FetchLoader>
  </HomeCardPreview>
</template>
